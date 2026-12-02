const mongoose = require('mongoose');

const rollSchema = new mongoose.Schema(
  {
    rollCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true,
      index: true,
    },
    initialLengthM: { type: Number, required: true, min: 0.1 },
    remainingLengthM: { type: Number, required: true, min: 0 },
    unitCostPerM: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['AVAILABLE', 'DEPLETED', 'DAMAGED'],
      default: 'AVAILABLE',
      index: true,
    },
    receivedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

rollSchema.pre('save', function (next) {
  if (this.status !== 'DAMAGED') {
    if (this.remainingLengthM <= 0.0001) {
      this.remainingLengthM = 0;
      this.status = 'DEPLETED';
    } else {
      this.status = 'AVAILABLE';
    }
  }
  next();
});

module.exports = mongoose.model('Roll', rollSchema);
