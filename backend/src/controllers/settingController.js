import SiteSetting from '../models/SiteSetting.js';
import asyncHandler from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';

// @desc    Get site settings
// @route   GET /api/settings
// @access  Public
export const getSettings = asyncHandler(async (req, res, next) => {
  let settings = await SiteSetting.findOne();
  
  if (!settings) {
    // Create default settings if none exist
    settings = await SiteSetting.create({});
  }
  
  successResponse(res, 200, 'Settings fetched successfully', settings);
});

// @desc    Update site settings
// @route   PUT /api/admin/settings
// @access  Private/Admin
export const updateSettings = asyncHandler(async (req, res, next) => {
  let settings = await SiteSetting.findOne();
  
  if (!settings) {
    settings = await SiteSetting.create(req.body);
  } else {
    settings = await SiteSetting.findOneAndUpdate({}, req.body, {
      new: true,
      runValidators: true,
    });
  }
  
  successResponse(res, 200, 'Settings updated successfully', settings);
});
