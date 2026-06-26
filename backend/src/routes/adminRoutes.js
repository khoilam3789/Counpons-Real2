import express from 'express';
import { protect, authorize } from '../middlewares/auth.js';
import {
  createCategory,
  getAdminCategories,
  getAdminCategory,
  updateCategory,
  deleteCategory
} from '../controllers/categoryController.js';
import {
  createTag,
  getAdminTags,
  getAdminTag,
  updateTag,
  deleteTag
} from '../controllers/tagController.js';
import {
  createBlog,
  getAdminBlogs,
  getAdminBlog,
  updateBlog,
  deleteBlog,
  publishBlog,
  unpublishBlog
} from '../controllers/blogController.js';
import {
  createStore,
  getAdminStores,
  getAdminStore,
  updateStore,
  deleteStore
} from '../controllers/storeController.js';
import {
  createCoupon,
  getAdminCoupons,
  getAdminCoupon,
  updateCoupon,
  deleteCoupon,
  activateCoupon,
  expireCoupon
} from '../controllers/couponController.js';
import { updateSettings } from '../controllers/settingController.js';
import { uploadImage } from '../controllers/uploadController.js';
import upload from '../middlewares/upload.js';

const router = express.Router();

// Apply auth middleware to all admin routes
router.use(protect);
router.use(authorize('admin', 'editor'));

// Category Admin Routes
router.route('/categories')
  .post(createCategory)
  .get(getAdminCategories);
  
router.route('/categories/:id')
  .get(getAdminCategory)
  .put(updateCategory)
  .delete(deleteCategory);

// Tag Admin Routes
router.route('/tags')
  .post(createTag)
  .get(getAdminTags);
  
router.route('/tags/:id')
  .get(getAdminTag)
  .put(updateTag)
  .delete(deleteTag);

// Blog Admin Routes
router.route('/blogs')
  .post(createBlog)
  .get(getAdminBlogs);
  
router.route('/blogs/:id')
  .get(getAdminBlog)
  .put(updateBlog)
  .delete(deleteBlog);

router.patch('/blogs/:id/publish', publishBlog);
router.patch('/blogs/:id/unpublish', unpublishBlog);

// Store Admin Routes
router.route('/stores')
  .post(createStore)
  .get(getAdminStores);
  
router.route('/stores/:id')
  .get(getAdminStore)
  .put(updateStore)
  .delete(deleteStore);

// Coupon Admin Routes
router.route('/coupons')
  .post(createCoupon)
  .get(getAdminCoupons);
  
router.route('/coupons/:id')
  .get(getAdminCoupon)
  .put(updateCoupon)
  .delete(deleteCoupon);
  
router.patch('/coupons/:id/active', activateCoupon);
router.patch('/coupons/:id/expired', expireCoupon);

// Setting Routes
router.route('/settings').put(updateSettings);

// Upload Admin Route
router.route('/uploads/image')
  .post(upload.single('image'), uploadImage);

export default router;
