const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Exterior Automotive Branding',
        'Interior Trim & Badge Mounting',
        'High-Temp Masking & Paint',
        'Reflective & Safety Striping',
        'NVH & Foam Gasketing',
        'Protective Surface Film',
      ],
      index: true,
    },
    widthMm: { type: Number, required: true, min: 1 },
    thicknessMicrons: { type: Number, required: true, min: 1 },
    manufacturer: { type: String, required: true, trim: true },
    standardRollLengthM: { type: Number, required: true, min: 1 },
    purchasePricePerM: { type: Number, required: true, min: 0 },
    sellingPricePerM: { type: Number, required: true, min: 0 },
    minStockLengthM: { type: Number, required: true, min: 0, default: 100 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
