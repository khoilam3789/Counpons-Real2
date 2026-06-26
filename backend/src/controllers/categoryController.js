import Category from '../models/Category.js';
import Store from '../models/Store.js';
import Coupon from '../models/Coupon.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { successResponse, paginatedResponse } from '../utils/apiResponse.js';
import { getPagination, getPaginationMeta } from '../utils/pagination.js';
import { generateUniqueSlug } from '../utils/slugify.js';

// @desc    Get all active categories
// @route   GET /api/categories
// @access  Public
export const getCategories = asyncHandler(async (req, res, next) => {
  const { keyword } = req.query;
  const query = { status: 'active' };
  
  if (keyword) {
    query.name = { $regex: keyword, $options: 'i' };
  }
  
  const categories = await Category.find(query).populate('parent', 'name slug');
  successResponse(res, 200, 'Categories fetched successfully', categories);
});

// @desc    Get single active category by slug
// @route   GET /api/categories/:slug
// @access  Public
export const getCategoryBySlug = asyncHandler(async (req, res, next) => {
  const category = await Category.findOne({ slug: req.params.slug, status: 'active' }).populate('parent', 'name slug');
  
  if (!category) {
    return next(new AppError('Category not found', 404));
  }
  
  successResponse(res, 200, 'Category fetched successfully', category);
});

// @desc    Create category
// @route   POST /api/admin/categories
// @access  Private/Admin
export const createCategory = asyncHandler(async (req, res, next) => {
  const { name } = req.body;
  if (!name) return next(new AppError('Category name is required', 400));
  
  req.body.slug = await generateUniqueSlug(Category, name);
  
  const category = await Category.create(req.body);
  successResponse(res, 201, 'Category created successfully', category);
});

// @desc    Get all categories (admin)
// @route   GET /api/admin/categories
// @access  Private/Admin
export const getAdminCategories = asyncHandler(async (req, res, next) => {
  const { page, limit, skip } = getPagination(req.query);
  const { keyword, status, type } = req.query;
  
  const query = {};
  if (keyword) query.name = { $regex: keyword, $options: 'i' };
  if (status) query.status = status;
  
  if (type) {
    if (type === 'store_related') {
      query.type = { $in: ['store', 'both'] };
    } else {
      query.type = type;
    }
  }
  
  const total = await Category.countDocuments(query);
  const categories = await Category.find(query)
    .populate('parent', 'name slug')
    .skip(skip)
    .limit(limit)
    .sort('-createdAt');
    
  paginatedResponse(res, 'Categories fetched successfully', categories, getPaginationMeta(total, page, limit));
});

// @desc    Get single category (admin)
// @route   GET /api/admin/categories/:id
// @access  Private/Admin
export const getAdminCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id).populate('parent', 'name slug');
  if (!category) return next(new AppError('Category not found', 404));
  successResponse(res, 200, 'Category fetched successfully', category);
});

// @desc    Update category
// @route   PUT /api/admin/categories/:id
// @access  Private/Admin
export const updateCategory = asyncHandler(async (req, res, next) => {
  let category = await Category.findById(req.params.id);
  if (!category) return next(new AppError('Category not found', 404));
  
  if (req.body.name && req.body.name !== category.name) {
    req.body.slug = await generateUniqueSlug(Category, req.body.name, category._id);
  }
  
  category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  
  successResponse(res, 200, 'Category updated successfully', category);
});

// @desc    Delete category (soft delete)
// @route   DELETE /api/admin/categories/:id
// @access  Private/Admin
export const deleteCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) return next(new AppError('Category not found', 404));
  
  category.status = 'inactive';
  await category.save();
  
  successResponse(res, 200, 'Category deleted (deactivated) successfully');
});

// @desc    Get coupons for a category
// @route   GET /api/categories/:slug/coupons
// @access  Public
export const getCouponsByCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findOne({ slug: req.params.slug, status: 'active' });
  if (!category) return next(new AppError('Category not found', 404));

  const stores = await Store.find({ categories: category._id, status: 'active' });
  const storeIds = stores.map(store => store._id);

  const { page, limit, skip } = getPagination(req.query);
  
  const total = await Coupon.countDocuments({ store: { $in: storeIds }, status: 'active' });
  const coupons = await Coupon.find({ store: { $in: storeIds }, status: 'active' })
    .populate('store', 'name slug logo')
    .skip(skip)
    .limit(limit)
    .sort('-createdAt');

  paginatedResponse(res, 'Category coupons fetched successfully', coupons, getPaginationMeta(total, page, limit));
});

// @desc    Get stores for a category
// @route   GET /api/categories/:slug/stores
// @access  Public
export const getStoresByCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findOne({ slug: req.params.slug, status: 'active' });
  if (!category) return next(new AppError('Category not found', 404));

  const { page, limit, skip } = getPagination(req.query);
  
  const total = await Store.countDocuments({ categories: category._id, status: 'active' });
  const stores = await Store.find({ categories: category._id, status: 'active' })
    .skip(skip)
    .limit(limit)
    .sort('name');

  paginatedResponse(res, 'Category stores fetched successfully', stores, getPaginationMeta(total, page, limit));
});
