import mongoose from 'mongoose';

const siteSettingSchema = new mongoose.Schema(
  {
    heroTitle: {
      type: String,
      default: 'Shop Now With Thousands Of Discount Codes',
    },
    heroSubtitle: {
      type: String,
      default: 'Huge savings with a completely free discount code constantly updated, over the world. Your source for coupons at checkout. Couponreals offers the biggest working promo codes and exclusive discounts',
    },
    aboutTitle: {
      type: String,
      default: 'About CouponReals',
    },
    aboutDescription: {
      type: String,
      default: 'CouponReals is your number one source for all things deals and coupons. We are dedicated to providing you the best of discounts, with a focus on dependability, customer service, and finding the best prices.',
    },
  },
  {
    timestamps: true,
  }
);

const SiteSetting = mongoose.model('SiteSetting', siteSettingSchema);
export default SiteSetting;
