import Tag from '../models/Tag.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { successResponse, paginatedResponse } from '../utils/apiResponse.js';
import { getPagination, getPaginationMeta } from '../utils/pagination.js';
import { generateUniqueSlug } from '../utils/slugify.js';

// @desc    Get all active tags
// @route   GET /api/tags
// @access  Public
export const getTags = asyncHandler(async (req, res, next) => {
  const { keyword } = req.query;
  const query = { status: 'active' };
  
  if (keyword) {
    query.name = { $regex: keyword, $options: 'i' };
  }
  
  const tags = await Tag.find(query);
  successResponse(res, 200, 'Tags fetched successfully', tags);
});

// @desc    Get single active tag by slug
// @route   GET /api/tags/:slug
// @access  Public
export const getTagBySlug = asyncHandler(async (req, res, next) => {
  const tag = await Tag.findOne({ slug: req.params.slug, status: 'active' });
  
  if (!tag) {
    return next(new AppError('Tag not found', 404));
  }
  
  successResponse(res, 200, 'Tag fetched successfully', tag);
});

// @desc    Create tag
// @route   POST /api/admin/tags
// @access  Private/Admin
export const createTag = asyncHandler(async (req, res, next) => {
  const { name } = req.body;
  if (!name) return next(new AppError('Tag name is required', 400));
  
  req.body.slug = await generateUniqueSlug(Tag, name);
  
  const tag = await Tag.create(req.body);
  successResponse(res, 201, 'Tag created successfully', tag);
});

// @desc    Get all tags (admin)
// @route   GET /api/admin/tags
// @access  Private/Admin
export const getAdminTags = asyncHandler(async (req, res, next) => {
  const { page, limit, skip } = getPagination(req.query);
  const { keyword, status } = req.query;
  
  const query = {};
  if (keyword) query.name = { $regex: keyword, $options: 'i' };
  if (status) query.status = status;
  
  const total = await Tag.countDocuments(query);
  const tags = await Tag.find(query).skip(skip).limit(limit).sort('-createdAt');
    
  paginatedResponse(res, 'Tags fetched successfully', tags, getPaginationMeta(total, page, limit));
});

// @desc    Get single tag (admin)
// @route   GET /api/admin/tags/:id
// @access  Private/Admin
export const getAdminTag = asyncHandler(async (req, res, next) => {
  const tag = await Tag.findById(req.params.id);
  if (!tag) return next(new AppError('Tag not found', 404));
  successResponse(res, 200, 'Tag fetched successfully', tag);
});

// @desc    Update tag
// @route   PUT /api/admin/tags/:id
// @access  Private/Admin
export const updateTag = asyncHandler(async (req, res, next) => {
  let tag = await Tag.findById(req.params.id);
  if (!tag) return next(new AppError('Tag not found', 404));
  
  if (req.body.name && req.body.name !== tag.name) {
    req.body.slug = await generateUniqueSlug(Tag, req.body.name, tag._id);
  }
  
  tag = await Tag.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  
  successResponse(res, 200, 'Tag updated successfully', tag);
});

// @desc    Delete tag (soft delete)
// @route   DELETE /api/admin/tags/:id
// @access  Private/Admin
export const deleteTag = asyncHandler(async (req, res, next) => {
  const tag = await Tag.findById(req.params.id);
  if (!tag) return next(new AppError('Tag not found', 404));
  
  tag.status = 'inactive';
  await tag.save();
  
  successResponse(res, 200, 'Tag deleted (deactivated) successfully');
});
