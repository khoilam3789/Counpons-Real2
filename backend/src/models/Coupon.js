import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema(
  {
    store: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Store',
      required: [true, 'Please add a store'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Please add a coupon title'],
      trim: true,
    },
    discount: {
      type: String,
    },
    helperText: {
      type: String,
    },
    isCode: {
      type: Boolean,
      default: false,
    },
    code: {
      type: String,
    },
    dealUrl: {
      type: String,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    expiryDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['active', 'expired', 'draft'],
      default: 'active',
    },
    clickCount: {
      type: Number,
      default: 0,
    },
    usedCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Coupon = mongoose.model('Coupon', couponSchema);
export default Coupon;
