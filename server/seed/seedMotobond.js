require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Roll = require('../models/Roll');
const Vendor = require('../models/Vendor');
const StockTransaction = require('../models/StockTransaction');

const CATEGORIES = [
  'Exterior Automotive Branding',
  'Interior Trim & Badge Mounting',
  'High-Temp Masking & Paint',
  'Reflective & Safety Striping',
  'NVH & Foam Gasketing',
  'Protective Surface Film',
];

const MANUFACTURERS = [
  'Motobond Spec-Line',
  'Apex Polymer',
  'KromaBond',
  'Vanguard Elastomers',
  'Tesa-Spec OEM',
];

const WIDTHS = [6, 9, 12, 18, 24, 36, 48, 50, 75];
const THICKNESSES = [150, 300, 450, 800, 1100, 1200, 1600];
const LENGTHS = [50, 66, 100];

async function seed() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/motobond_inventory';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB. Seeding Motobond Industries dataset...');

  await Promise.all([
    Product.deleteMany({}),
    Roll.deleteMany({}),
    Vendor.deleteMany({}),
    StockTransaction.deleteMany({}),
  ]);

  const vendors = await Vendor.insertMany([
    {
      name: 'Apex Polymer Adhesives Pvt Ltd',
      contactPerson: 'Raghavendra Nair',
      email: 'sales@apexpolymer.example',
      phone: '+91-44-2819-4410',
      gstOrTaxId: '33AABCA4921D1Z5',
      address: 'Plot 14, Ambattur Industrial Estate, Chennai, TN',
    },
    {
      name: 'KromaBond Specialty Films',
      contactPerson: 'Meera Krishnan',
      email: 'accounts@kromabond.example',
      phone: '+91-44-4208-7730',
      gstOrTaxId: '33AADCK8812M1Z2',
      address: 'SIPCOT Industrial Park Phase II, Sriperumbudur, TN',
    },
    {
      name: 'Vanguard Elastomers & Tapes',
      contactPerson: 'Vikramaditya Rao',
      email: 'orders@vanguardtapes.example',
      phone: '+91-80-2550-9102',
      gstOrTaxId: '29AABCV3319K1Z8',
      address: 'Peenya Stage III, Bengaluru, KA',
    },
    {
      name: 'AutoShield Coatings & Substrates',
      contactPerson: 'Ananya Deshmukh',
      email: 'supply@autoshield.example',
      phone: '+91-20-2745-6190',
      gstOrTaxId: '27AAECA7192P1Z9',
      address: 'Chakan MIDC Phase I, Pune, MH',
    },
  ]);

  // Generate 200 distinct automotive adhesive tape SKUs
  const productDocs = [];
  for (let i = 1; i <= 200; i++) {
    const category = CATEGORIES[(i - 1) % CATEGORIES.length];
    const widthMm = WIDTHS[i % WIDTHS.length];
    const thicknessMicrons = THICKNESSES[i % THICKNESSES.length];
    const standardRollLengthM = LENGTHS[i % LENGTHS.length];
    const manufacturer = MANUFACTURERS[i % MANUFACTURERS.length];
    const purchasePricePerM = 20 + (i % 45);
    const sellingPricePerM = Math.round(purchasePricePerM * 1.65);
    const skuNum = String(i).padStart(3, '0');

    productDocs.push({
      sku: `MB-TP-${skuNum}`,
      name: `Motobond ${category.split(' ')[0]} Grade-${skuNum} (${widthMm}mm)`,
      category,
      widthMm,
      thicknessMicrons,
      manufacturer,
      standardRollLengthM,
      purchasePricePerM,
      sellingPricePerM,
      // Make every 12th product intentionally low-stock for immediate dashboard visibility
      minStockLengthM: i % 12 === 0 ? standardRollLengthM * 3 : standardRollLengthM * 1.5,
      isActive: true,
    });
  }

  const insertedProducts = await Product.insertMany(productDocs);

  const rollDocs = [];
  insertedProducts.forEach((prod, idx) => {
    const vendor = vendors[idx % vendors.length];
    const isLowStockSample = (idx + 1) % 12 === 0;
    const rollCount = isLowStockSample ? 1 : 3;

    for (let r = 1; r <= rollCount; r++) {
      // Simulate partial cut roll on R2 for realistic roll-level tracking
      const isPartiallyCut = r === 2 && idx % 3 === 0;
      const remaining = isPartiallyCut
        ? Number((prod.standardRollLengthM * 0.65).toFixed(2))
        : prod.standardRollLengthM;

      rollDocs.push({
        rollCode: `${prod.sku}-R${String(r).padStart(2, '0')}`,
        product: prod._id,
        vendor: vendor._id,
        initialLengthM: prod.standardRollLengthM,
        remainingLengthM: remaining,
        unitCostPerM: prod.purchasePricePerM,
        status: 'AVAILABLE',
      });
    }

    // Add 1 damaged roll on first 5 products to verify exclusion from available stock
    if (idx < 5) {
      rollDocs.push({
        rollCode: `${prod.sku}-DMG`,
        product: prod._id,
        vendor: vendor._id,
        initialLengthM: prod.standardRollLengthM,
        remainingLengthM: 0,
        unitCostPerM: prod.purchasePricePerM,
        status: 'DAMAGED',
      });
    }
  });

  const insertedRolls = await Roll.insertMany(rollDocs);

  const txDocs = insertedRolls.slice(0, 60).map((r) => ({
    type: r.status === 'DAMAGED' ? 'DAMAGE_ADJUSTMENT' : 'RECEIPT',
    product: r.product,
    roll: r._id,
    vendor: r.vendor,
    lengthDeltaM: r.status === 'DAMAGED' ? -r.initialLengthM : r.initialLengthM,
    remainingAfterM: r.remainingLengthM,
    notes:
      r.status === 'DAMAGED'
        ? 'Quarantined edge-crushed roll upon QC check'
        : 'Initial warehouse stock receipt',
  }));

  await StockTransaction.insertMany(txDocs);

  console.log(
    `Seeded ${insertedProducts.length} products, ${insertedRolls.length} rolls, and ${vendors.length} vendors for Motobond Industries.`
  );
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
