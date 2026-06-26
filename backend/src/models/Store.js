import mongoose from 'mongoose';

const storeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a store name'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    title: String,
    logo: String,
    websiteUrl: String,
    affiliateUrl: String,
    description: String,
    categories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
      },
    ],
    ratingValue: {
      type: Number,
      default: 0,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },
    howToApply: [String],
    faqs: [
      {
        question: String,
        answer: String,
      },
    ],
    relativeStores: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Store',
      },
    ],
    isPopular: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual field to populate coupons
storeSchema.virtual('coupons', {
  ref: 'Coupon',
  localField: '_id',
  foreignField: 'store',
  justOne: false,
});

const Store = mongoose.model('Store', storeSchema);
export default Store;
