import BlogPost from '../models/BlogPost.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { successResponse, paginatedResponse } from '../utils/apiResponse.js';
import { getPagination, getPaginationMeta } from '../utils/pagination.js';
import { generateUniqueSlug } from '../utils/slugify.js';

// @desc    Get all published blogs
// @route   GET /api/blogs
// @access  Public
export const getBlogs = asyncHandler(async (req, res, next) => {
  const { page, limit, skip } = getPagination(req.query);
  const { keyword, category, tag } = req.query;
  
  const query = { status: 'published' };
  
  if (keyword) query.title = { $regex: keyword, $options: 'i' };
  if (category) query.category = category;
  if (tag) query.tags = tag;
  
  const total = await BlogPost.countDocuments(query);
  const blogs = await BlogPost.find(query)
    .populate('category', 'name slug')
    .populate('tags', 'name slug')
    .populate('author', 'name')
    .skip(skip)
    .limit(limit)
    .sort('-publishedAt');
    
  paginatedResponse(res, 'Blogs fetched successfully', blogs, getPaginationMeta(total, page, limit));
});

// @desc    Get single published blog by slug
// @route   GET /api/blogs/:slug
// @access  Public
export const getBlogBySlug = asyncHandler(async (req, res, next) => {
  const blog = await BlogPost.findOne({ slug: req.params.slug, status: 'published' })
    .populate('category', 'name slug')
    .populate('tags', 'name slug')
    .populate('author', 'name');
    
  if (!blog) return next(new AppError('Blog not found', 404));
  successResponse(res, 200, 'Blog fetched successfully', blog);
});

// @desc    Create blog
// @route   POST /api/admin/blogs
// @access  Private/Admin
export const createBlog = asyncHandler(async (req, res, next) => {
  const { title } = req.body;
  if (!title) return next(new AppError('Blog title is required', 400));
  
  req.body.slug = await generateUniqueSlug(BlogPost, title);
  req.body.author = req.user.id;
  
  const blog = await BlogPost.create(req.body);
  successResponse(res, 201, 'Blog created successfully', blog);
});

// @desc    Get all blogs (admin)
// @route   GET /api/admin/blogs
// @access  Private/Admin
export const getAdminBlogs = asyncHandler(async (req, res, next) => {
  const { page, limit, skip } = getPagination(req.query);
  const { keyword, status, category, tag } = req.query;
  
  const query = {};
  if (keyword) query.title = { $regex: keyword, $options: 'i' };
  if (status) query.status = status;
  if (category) query.category = category;
  if (tag) query.tags = tag;
  
  const total = await BlogPost.countDocuments(query);
  const blogs = await BlogPost.find(query)
    .populate('category', 'name slug')
    .populate('tags', 'name slug')
    .populate('author', 'name')
    .skip(skip)
    .limit(limit)
    .sort('-createdAt');
    
  paginatedResponse(res, 'Blogs fetched successfully', blogs, getPaginationMeta(total, page, limit));
});

// @desc    Get single blog (admin)
// @route   GET /api/admin/blogs/:id
// @access  Private/Admin
export const getAdminBlog = asyncHandler(async (req, res, next) => {
  const blog = await BlogPost.findById(req.params.id)
    .populate('category', 'name slug')
    .populate('tags', 'name slug')
    .populate('author', 'name');
    
  if (!blog) return next(new AppError('Blog not found', 404));
  successResponse(res, 200, 'Blog fetched successfully', blog);
});

// @desc    Update blog
// @route   PUT /api/admin/blogs/:id
// @access  Private/Admin
export const updateBlog = asyncHandler(async (req, res, next) => {
  let blog = await BlogPost.findById(req.params.id);
  if (!blog) return next(new AppError('Blog not found', 404));
  
  if (req.body.title && req.body.title !== blog.title) {
    req.body.slug = await generateUniqueSlug(BlogPost, req.body.title, blog._id);
  }
  
  blog = await BlogPost.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  
  successResponse(res, 200, 'Blog updated successfully', blog);
});

// @desc    Delete blog (soft delete)
// @route   DELETE /api/admin/blogs/:id
// @access  Private/Admin
export const deleteBlog = asyncHandler(async (req, res, next) => {
  const blog = await BlogPost.findById(req.params.id);
  if (!blog) return next(new AppError('Blog not found', 404));
  
  blog.status = 'archived';
  await blog.save();
  successResponse(res, 200, 'Blog deleted (archived) successfully');
});

// @desc    Publish blog
// @route   PATCH /api/admin/blogs/:id/publish
// @access  Private/Admin
export const publishBlog = asyncHandler(async (req, res, next) => {
  const blog = await BlogPost.findById(req.params.id);
  if (!blog) return next(new AppError('Blog not found', 404));
  
  blog.status = 'published';
  blog.publishedAt = Date.now();
  await blog.save();
  
  successResponse(res, 200, 'Blog published successfully', blog);
});

// @desc    Unpublish blog
// @route   PATCH /api/admin/blogs/:id/unpublish
// @access  Private/Admin
export const unpublishBlog = asyncHandler(async (req, res, next) => {
  const blog = await BlogPost.findById(req.params.id);
  if (!blog) return next(new AppError('Blog not found', 404));
  
  blog.status = 'draft';
  await blog.save();
  
  successResponse(res, 200, 'Blog unpublished successfully', blog);
});
