import express from 'express';
import { getCategories, getCategoryBySlug, getCouponsByCategory, getStoresByCategory } from '../controllers/categoryController.js';
import { getTags, getTagBySlug } from '../controllers/tagController.js';
import { getBlogs, getBlogBySlug } from '../controllers/blogController.js';
import { getStores, getPopularStores, searchStores, getStoreBySlug } from '../controllers/storeController.js';
import { getCoupons, getDealsOfToday, getCouponsByStore } from '../controllers/couponController.js';
import { getSettings } from '../controllers/settingController.js';

const router = express.Router();

router.get('/categories', getCategories);
router.get('/categories/:slug', getCategoryBySlug);
router.get('/categories/:slug/coupons', getCouponsByCategory);
router.get('/categories/:slug/stores', getStoresByCategory);

router.get('/tags', getTags);
router.get('/tags/:slug', getTagBySlug);

router.get('/blogs', getBlogs);
router.get('/blogs/:slug', getBlogBySlug);

router.get('/stores/search', searchStores);
router.get('/stores/popular', getPopularStores);
router.get('/stores', getStores);
router.get('/stores/:slug', getStoreBySlug);
router.get('/stores/:slug/coupons', getCouponsByStore);

router.get('/coupons/deals-of-today', getDealsOfToday);
router.get('/coupons', getCoupons);

router.get('/settings', getSettings);

export default router;
