import Coupon from '../models/Coupon.js';
import Store from '../models/Store.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { successResponse, paginatedResponse } from '../utils/apiResponse.js';
import { getPagination, getPaginationMeta } from '../utils/pagination.js';

// @desc    Get all active coupons
// @route   GET /api/coupons
// @access  Public
export const getCoupons = asyncHandler(async (req, res, next) => {
  const { page, limit, skip } = getPagination(req.query);
  const query = { status: 'active' };
  
  const total = await Coupon.countDocuments(query);
  const coupons = await Coupon.find(query)
    .populate('store', 'name slug logo')
    .skip(skip)
    .limit(limit)
    .sort('-createdAt');
    
  paginatedResponse(res, 'Coupons fetched successfully', coupons, getPaginationMeta(total, page, limit));
});

// @desc    Get deals of today (active, not expired)
// @route   GET /api/coupons/deals-of-today
// @access  Public
export const getDealsOfToday = asyncHandler(async (req, res, next) => {
  const query = {
    status: 'active',
    isFeatured: true,
    $or: [
      { expiryDate: { $gte: new Date() } },
      { expiryDate: null }
    ]
  };
  
  const coupons = await Coupon.find(query)
    .populate('store', 'name slug logo')
    .sort('-createdAt')
    .limit(20);
    
  successResponse(res, 200, 'Deals of today fetched successfully', coupons);
});

// @desc    Get coupons for a store
// @route   GET /api/stores/:slug/coupons
// @access  Public
export const getCouponsByStore = asyncHandler(async (req, res, next) => {
  const store = await Store.findOne({ slug: req.params.slug, status: 'active' });
  if (!store) return next(new AppError('Store not found', 404));
  
  const coupons = await Coupon.find({ store: store._id, status: 'active' });
  successResponse(res, 200, 'Store coupons fetched successfully', coupons);
});

// @desc    Create coupon
// @route   POST /api/admin/coupons
// @access  Private/Admin
export const createCoupon = asyncHandler(async (req, res, next) => {
  const coupon = await Coupon.create(req.body);
  successResponse(res, 201, 'Coupon created successfully', coupon);
});

// @desc    Get all coupons (admin)
// @route   GET /api/admin/coupons
// @access  Private/Admin
export const getAdminCoupons = asyncHandler(async (req, res, next) => {
  const { page, limit, skip } = getPagination(req.query);
  const { status, store } = req.query;
  
  const query = {};
  if (status) query.status = status;
  if (store) query.store = store;
  
  const total = await Coupon.countDocuments(query);
  const coupons = await Coupon.find(query)
    .populate('store', 'name slug')
    .skip(skip)
    .limit(limit)
    .sort('-createdAt');
    
  paginatedResponse(res, 'Coupons fetched successfully', coupons, getPaginationMeta(total, page, limit));
});

// @desc    Get single coupon (admin)
// @route   GET /api/admin/coupons/:id
// @access  Private/Admin
export const getAdminCoupon = asyncHandler(async (req, res, next) => {
  const coupon = await Coupon.findById(req.params.id).populate('store', 'name slug');
  if (!coupon) return next(new AppError('Coupon not found', 404));
  successResponse(res, 200, 'Coupon fetched successfully', coupon);
});

// @desc    Update coupon
// @route   PUT /api/admin/coupons/:id
// @access  Private/Admin
export const updateCoupon = asyncHandler(async (req, res, next) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  
  if (!coupon) return next(new AppError('Coupon not found', 404));
  successResponse(res, 200, 'Coupon updated successfully', coupon);
});

// @desc    Delete coupon
// @route   DELETE /api/admin/coupons/:id
// @access  Private/Admin
export const deleteCoupon = asyncHandler(async (req, res, next) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) return next(new AppError('Coupon not found', 404));
  
  coupon.status = 'draft'; // soft delete
  await coupon.save();
  successResponse(res, 200, 'Coupon deleted (set to draft) successfully');
});

// @desc    Activate coupon
// @route   PATCH /api/admin/coupons/:id/active
// @access  Private/Admin
export const activateCoupon = asyncHandler(async (req, res, next) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) return next(new AppError('Coupon not found', 404));
  
  coupon.status = 'active';
  await coupon.save();
  successResponse(res, 200, 'Coupon activated successfully', coupon);
});

// @desc    Expire coupon
// @route   PATCH /api/admin/coupons/:id/expired
// @access  Private/Admin
export const expireCoupon = asyncHandler(async (req, res, next) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) return next(new AppError('Coupon not found', 404));
  
  coupon.status = 'expired';
  await coupon.save();
  successResponse(res, 200, 'Coupon expired successfully', coupon);
});
