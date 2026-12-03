const crypto = require('crypto');
const Product = require('../models/Product');
const Roll = require('../models/Roll');
const Vendor = require('../models/Vendor');
const StockTransaction = require('../models/StockTransaction');

function generateRollCode(sku) {
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${sku}-${suffix}`;
}

// GET /api/inventory/products?search=&category=&includeInactive=false
exports.getInventorySummary = async (req, res, next) => {
  try {
    const { search = '', category = '', includeInactive = 'false' } = req.query;
    const productFilter = includeInactive === 'true' ? {} : { isActive: true };

    if (category && category !== 'ALL') {
      productFilter.category = category;
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      productFilter.$or = [{ name: regex }, { sku: regex }, { manufacturer: regex }];
    }

    const products = await Product.find(productFilter).sort({ sku: 1 }).lean();
    const productIds = products.map((p) => p._id);

    const rollStats = await Roll.aggregate([
      {
        $match: {
          product: { $in: productIds },
          status: 'AVAILABLE',
          remainingLengthM: { $gt: 0 },
        },
      },
      {
        $group: {
          _id: '$product',
          availableRolls: { $sum: 1 },
          totalLengthM: { $sum: '$remainingLengthM' },
          totalValue: {
            $sum: { $multiply: ['$remainingLengthM', '$unitCostPerM'] },
          },
        },
      },
    ]);

    const statsMap = new Map(rollStats.map((s) => [String(s._id), s]));

    const data = products.map((prod) => {
      const stat = statsMap.get(String(prod._id)) || {
        availableRolls: 0,
        totalLengthM: 0,
        totalValue: 0,
      };
      const totalLengthM = Number(stat.totalLengthM.toFixed(2));
      return {
        ...prod,
        availableRolls: stat.availableRolls,
        totalLengthM,
        totalValue: Number(stat.totalValue.toFixed(2)),
        isLowStock: prod.isActive && totalLengthM < prod.minStockLengthM,
      };
    });

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// GET /api/inventory/products/:productId/rolls
exports.getProductRolls = async (req, res, next) => {
  try {
    const rolls = await Roll.find({
      product: req.params.productId,
      status: 'AVAILABLE',
      remainingLengthM: { $gt: 0 },
    })
      .populate('vendor', 'name')
      .sort({ remainingLengthM: 1, receivedAt: 1 })
      .lean();

    res.json({ success: true, data: rolls });
  } catch (err) {
    next(err);
  }
};

// POST /api/inventory/receipts
exports.addStockReceipt = async (req, res, next) => {
  try {
    const {
      productId,
      vendorId,
      rollCount,
      lengthPerRollM,
      unitCostPerM,
      purchaseAt,
      notes,
    } = req.body;

    const rollsNum = Number(rollCount);
    const lenNum = Number(lengthPerRollM);
    const purchaseDate = new Date(purchaseAt);

    if (!productId || !vendorId) {
      return res.status(400).json({ success: false, message: 'Product and vendor are required.' });
    }
    if (!purchaseAt || Number.isNaN(purchaseDate.getTime())) {
      return res.status(400).json({ success: false, message: 'A valid purchase date and time are required.' });
    }
    if (!Number.isInteger(rollsNum) || rollsNum < 1 || rollsNum > 500) {
      return res.status(400).json({ success: false, message: 'Roll count must be between 1 and 500.' });
    }
    if (!Number.isFinite(lenNum) || lenNum <= 0) {
      return res.status(400).json({ success: false, message: 'Length per roll must be greater than 0m.' });
    }

    const [product, vendor] = await Promise.all([
      Product.findById(productId),
      Vendor.findById(vendorId),
    ]);

    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Active product not found.' });
    }
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found.' });
    }

    const costPerM =
      unitCostPerM !== undefined && unitCostPerM !== ''
        ? Number(unitCostPerM)
        : product.purchasePricePerM;

    const createdRolls = [];
    for (let i = 0; i < rollsNum; i++) {
      createdRolls.push({
        rollCode: generateRollCode(product.sku),
        product: product._id,
        vendor: vendor._id,
        initialLengthM: lenNum,
        remainingLengthM: lenNum,
        unitCostPerM: costPerM,
        status: 'AVAILABLE',
      });
    }

    const insertedRolls = await Roll.insertMany(createdRolls);

    const transactions = insertedRolls.map((r) => ({
      type: 'RECEIPT',
      product: product._id,
      roll: r._id,
      vendor: vendor._id,
      purchaseAt: purchaseDate,
      lengthDeltaM: lenNum,
      remainingAfterM: r.remainingLengthM,
      notes: notes || `Received ${lenNum}m roll from ${vendor.name}`,
    }));

    await StockTransaction.insertMany(transactions);

    res.status(201).json({
      success: true,
      message: `Added ${rollsNum} roll(s) (${(rollsNum * lenNum).toFixed(2)}m total) for ${product.name}.`,
      data: { rollsCreated: insertedRolls.length },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/inventory/cut
exports.cutRollLength = async (req, res, next) => {
  try {
    const { rollId, cutLengthM, notes } = req.body;
    const cutLen = Number(cutLengthM);

    if (!rollId || !Number.isFinite(cutLen) || cutLen <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid roll selection and positive cutting length are required.',
      });
    }

    const roll = await Roll.findById(rollId).populate('product');
    if (!roll) {
      return res.status(404).json({ success: false, message: 'Roll not found.' });
    }
    if (roll.status !== 'AVAILABLE') {
      return res.status(400).json({
        success: false,
        message: `Roll ${roll.rollCode} is ${roll.status.toLowerCase()} and cannot be cut.`,
      });
    }
    if (cutLen > roll.remainingLengthM + 1e-6) {
      return res.status(400).json({
        success: false,
        message: `Insufficient length on roll ${roll.rollCode}. Available: ${roll.remainingLengthM.toFixed(2)}m, requested: ${cutLen.toFixed(2)}m.`,
      });
    }

    const nextRemaining = Math.max(0, Number((roll.remainingLengthM - cutLen).toFixed(3)));
    roll.remainingLengthM = nextRemaining;
    await roll.save();

    const tx = await StockTransaction.create({
      type: 'CUT',
      product: roll.product._id,
      roll: roll._id,
      vendor: roll.vendor,
      lengthDeltaM: -cutLen,
      remainingAfterM: nextRemaining,
      notes: notes || `Cut ${cutLen}m from roll ${roll.rollCode}`,
    });

    res.json({
      success: true,
      message: `Cut ${cutLen}m from ${roll.rollCode}. Remaining length: ${nextRemaining.toFixed(2)}m.`,
      data: { roll, transaction: tx },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/inventory/rolls/:rollId/damage
exports.markRollDamaged = async (req, res, next) => {
  try {
    const { notes } = req.body;
    const roll = await Roll.findById(req.params.rollId).populate('product');
    if (!roll) {
      return res.status(404).json({ success: false, message: 'Roll not found.' });
    }
    if (roll.status !== 'AVAILABLE') {
      return res.status(400).json({ success: false, message: 'Only available rolls can be marked damaged.' });
    }

    const lostLength = roll.remainingLengthM;
    roll.status = 'DAMAGED';
    roll.remainingLengthM = 0;
    await roll.save();

    await StockTransaction.create({
      type: 'DAMAGE_ADJUSTMENT',
      product: roll.product._id,
      roll: roll._id,
      vendor: roll.vendor,
      lengthDeltaM: -lostLength,
      remainingAfterM: 0,
      notes: notes || `Marked roll ${roll.rollCode} as damaged/unusable`,
    });

    res.json({
      success: true,
      message: `Roll ${roll.rollCode} excluded from available inventory (${lostLength.toFixed(2)}m written off).`,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/inventory/transactions?type=&limit=100
exports.getTransactions = async (req, res, next) => {
  try {
    const { type = 'ALL', limit = 100 } = req.query;
    const filter = {};
    if (type && type !== 'ALL') {
      filter.type = type;
    }

    const logs = await StockTransaction.find(filter)
      .populate('product', 'name sku category')
      .populate('roll', 'rollCode remainingLengthM status')
      .populate('vendor', 'name')
      .sort({ createdAt: -1 })
      .limit(Math.min(Number(limit) || 100, 500))
      .lean();

    res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
};
