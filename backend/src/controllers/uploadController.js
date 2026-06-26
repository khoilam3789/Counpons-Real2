import cloudinary from '../config/cloudinary.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { successResponse } from '../utils/apiResponse.js';
import streamifier from 'streamifier';

// @desc    Upload image to Cloudinary
// @route   POST /api/admin/uploads/image
// @access  Private/Admin
export const uploadImage = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please upload a file', 400));
  }

  const streamUpload = (req) => {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'couponreals' },
        (error, result) => {
          if (result) {
            resolve(result);
          } else {
            reject(error);
          }
        }
      );
      streamifier.createReadStream(req.file.buffer).pipe(stream);
    });
  };

  const result = await streamUpload(req);

  successResponse(res, 200, 'Image uploaded successfully', {
    url: result.secure_url,
    publicId: result.public_id,
  });
});
