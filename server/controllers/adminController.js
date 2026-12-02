const Product = require('../models/Product');
const Roll = require('../models/Roll');
const Vendor = require('../models/Vendor');
const StockTransaction = require('../models/StockTransaction');

// GET /api/admin/dashboard
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [activeProducts, rollTotals, recentTransactions] = await Promise.all([
      Product.find({ isActive: true }).lean(),
      Roll.aggregate([
        { $match: { status: 'AVAILABLE', remainingLengthM: { $gt: 0 } } },
        {
          $group: {
            _id: '$product',
            rolls: { $sum: 1 },
            lengthM: { $sum: '$remainingLengthM' },
            value: { $sum: { $multiply: ['$remainingLengthM', '$unitCostPerM'] } },
          },
        },
      ]),
      StockTransaction.find({})
        .populate('product', 'name sku')
        .populate('roll', 'rollCode')
        .populate('vendor', 'name')
        .sort({ createdAt: -1 })
        .limit(12)
        .lean(),
    ]);

    const mapByProd = new Map(rollTotals.map((r) => [String(r._id), r]));

    let totalAvailableRolls = 0;
    let totalInventoryLengthM = 0;
    let totalInventoryValue = 0;
    const lowStockProducts = [];

    for (const prod of activeProducts) {
      const s = mapByProd.get(String(prod._id)) || { rolls: 0, lengthM: 0, value: 0 };
      totalAvailableRolls += s.rolls;
      totalInventoryLengthM += s.lengthM;
      totalInventoryValue += s.value;

      if (s.lengthM < prod.minStockLengthM) {
        lowStockProducts.push({
          _id: prod._id,
          sku: prod.sku,
          name: prod.name,
          category: prod.category,
          availableRolls: s.rolls,
          totalLengthM: Number(s.lengthM.toFixed(2)),
          minStockLengthM: prod.minStockLengthM,
          deficitM: Number((prod.minStockLengthM - s.lengthM).toFixed(2)),
        });
      }
    }

    lowStockProducts.sort((a, b) => b.deficitM - a.deficitM);

    res.json({
      success: true,
      data: {
        totalProducts: activeProducts.length,
        totalAvailableRolls,
        totalInventoryLengthM: Number(totalInventoryLengthM.toFixed(2)),
        totalInventoryValue: Number(totalInventoryValue.toFixed(2)),
        lowStockCount: lowStockProducts.length,
        lowStockProducts,
        recentTransactions,
      },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/products
exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, message: 'Product created.', data: product });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'SKU already exists.' });
    }
    next(err);
  }
};

// PUT /api/admin/products/:id
exports.updateProduct = async (req, res, next) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    res.json({ success: true, message: 'Product updated.', data: updated });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/products/:id/toggle-active
exports.toggleProductStatus = async (req, res, next) => {
  try {
    const prod = await Product.findById(req.params.id);
    if (!prod) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    prod.isActive = !prod.isActive;
    await prod.save();
    res.json({
      success: true,
      message: `Product ${prod.isActive ? 'activated' : 'deactivated'}.`,
      data: prod,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/vendors
exports.getVendors = async (req, res, next) => {
  try {
    const vendors = await Vendor.find({}).sort({ name: 1 }).lean();

    const purchaseStats = await StockTransaction.aggregate([
      { $match: { type: 'RECEIPT', vendor: { $ne: null } } },
      {
        $group: {
          _id: '$vendor',
          totalRollsSupplied: { $sum: 1 },
          totalMetresSupplied: { $sum: '$lengthDeltaM' },
          distinctProducts: { $addToSet: '$product' },
          lastSupplyDate: { $max: '$createdAt' },
        },
      },
    ]);

    const statsMap = new Map(purchaseStats.map((s) => [String(s._id), s]));

    const enriched = vendors.map((v) => {
      const s = statsMap.get(String(v._id));
      return {
        ...v,
        totalRollsSupplied: s ? s.totalRollsSupplied : 0,
        totalMetresSupplied: s ? Number(s.totalMetresSupplied.toFixed(2)) : 0,
        productsSuppliedCount: s ? s.distinctProducts.length : 0,
        lastSupplyDate: s ? s.lastSupplyDate : null,
      };
    });

    res.json({ success: true, data: enriched });
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/vendors
exports.createVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.create(req.body);
    res.status(201).json({ success: true, message: 'Vendor added.', data: vendor });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Vendor name already exists.' });
    }
    next(err);
  }
};

// GET /api/admin/vendors/:vendorId/history
exports.getVendorHistory = async (req, res, next) => {
  try {
    const history = await StockTransaction.find({
      vendor: req.params.vendorId,
      type: 'RECEIPT',
    })
      .populate('product', 'sku name category')
      .populate('roll', 'rollCode initialLengthM remainingLengthM status')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json({ success: true, data: history });
  } catch (err) {
    next(err);
  }
};
