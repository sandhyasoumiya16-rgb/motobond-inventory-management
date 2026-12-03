const mongoose = require('mongoose');

const stockTransactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ['RECEIPT', 'CUT', 'DAMAGE_ADJUSTMENT'],
      index: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    roll: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Roll',
      required: true,
      index: true,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
    },
    purchaseAt: { type: Date },
    lengthDeltaM: {
      type: Number,
      required: true,
    },
    remainingAfterM: {
      type: Number,
      required: true,
      min: 0,
    },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StockTransaction', stockTransactionSchema);
