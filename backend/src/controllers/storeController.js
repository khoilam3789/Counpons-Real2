import Store from '../models/Store.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { successResponse, paginatedResponse } from '../utils/apiResponse.js';
import { getPagination, getPaginationMeta } from '../utils/pagination.js';
import { generateUniqueSlug } from '../utils/slugify.js';

// @desc    Get all active stores
// @route   GET /api/stores
// @access  Public
export const getStores = asyncHandler(async (req, res, next) => {
  const { page, limit, skip } = getPagination(req.query);
  
  const query = { status: 'active' };
  
  const total = await Store.countDocuments(query);
  const stores = await Store.find(query)
    .populate('categories', 'name slug')
    .skip(skip)
    .limit(limit)
    .sort('name');
    
  paginatedResponse(res, 'Stores fetched successfully', stores, getPaginationMeta(total, page, limit));
});

// @desc    Get popular stores
// @route   GET /api/stores/popular
// @access  Public
export const getPopularStores = asyncHandler(async (req, res, next) => {
  const stores = await Store.find({ status: 'active', isPopular: true })
    .populate('categories', 'name slug')
    .limit(10);
    
  successResponse(res, 200, 'Popular stores fetched successfully', stores);
});

// @desc    Search stores
// @route   GET /api/stores/search?q=
// @access  Public
export const searchStores = asyncHandler(async (req, res, next) => {
  const { q } = req.query;
  const { page, limit, skip } = getPagination(req.query);
  
  const query = { status: 'active' };
  if (q) {
    query.name = { $regex: q, $options: 'i' };
  }
  
  const total = await Store.countDocuments(query);
  const stores = await Store.find(query)
    .populate('categories', 'name slug')
    .skip(skip)
    .limit(limit);
    
  paginatedResponse(res, 'Store search results', stores, getPaginationMeta(total, page, limit));
});

// @desc    Get single active store by slug
// @route   GET /api/stores/:slug
// @access  Public
export const getStoreBySlug = asyncHandler(async (req, res, next) => {
  const store = await Store.findOne({ slug: req.params.slug, status: 'active' })
    .populate('categories', 'name slug')
    .populate('relativeStores', 'name slug logo')
    .populate({
      path: 'coupons',
      match: { status: 'active' }
    });
    
  if (!store) return next(new AppError('Store not found', 404));
  successResponse(res, 200, 'Store fetched successfully', store);
});

// @desc    Create store
// @route   POST /api/admin/stores
// @access  Private/Admin
export const createStore = asyncHandler(async (req, res, next) => {
  const { name } = req.body;
  if (!name) return next(new AppError('Store name is required', 400));
  
  req.body.slug = await generateUniqueSlug(Store, name);
  
  const store = await Store.create(req.body);
  successResponse(res, 201, 'Store created successfully', store);
});

// @desc    Get all stores (admin)
// @route   GET /api/admin/stores
// @access  Private/Admin
export const getAdminStores = asyncHandler(async (req, res, next) => {
  const { page, limit, skip } = getPagination(req.query);
  const { keyword, status } = req.query;
  
  const query = {};
  if (keyword) query.name = { $regex: keyword, $options: 'i' };
  if (status) query.status = status;
  
  const total = await Store.countDocuments(query);
  const stores = await Store.find(query)
    .populate('categories', 'name slug')
    .skip(skip)
    .limit(limit)
    .sort('-createdAt');
    
  paginatedResponse(res, 'Stores fetched successfully', stores, getPaginationMeta(total, page, limit));
});

// @desc    Get single store (admin)
// @route   GET /api/admin/stores/:id
// @access  Private/Admin
export const getAdminStore = asyncHandler(async (req, res, next) => {
  const store = await Store.findById(req.params.id)
    .populate('categories', 'name slug')
    .populate('relativeStores', 'name slug logo');
    
  if (!store) return next(new AppError('Store not found', 404));
  successResponse(res, 200, 'Store fetched successfully', store);
});

// @desc    Update store
// @route   PUT /api/admin/stores/:id
// @access  Private/Admin
export const updateStore = asyncHandler(async (req, res, next) => {
  let store = await Store.findById(req.params.id);
  if (!store) return next(new AppError('Store not found', 404));
  
  if (req.body.name && req.body.name !== store.name) {
    req.body.slug = await generateUniqueSlug(Store, req.body.name, store._id);
  }
  
  store = await Store.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  
  successResponse(res, 200, 'Store updated successfully', store);
});

// @desc    Delete store (soft delete)
// @route   DELETE /api/admin/stores/:id
// @access  Private/Admin
export const deleteStore = asyncHandler(async (req, res, next) => {
  const store = await Store.findById(req.params.id);
  if (!store) return next(new AppError('Store not found', 404));
  
  store.status = 'inactive';
  await store.save();
  successResponse(res, 200, 'Store deleted (deactivated) successfully');
});
