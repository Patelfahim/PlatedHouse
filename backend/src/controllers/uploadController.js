const asyncHandler = require("express-async-handler");
const AppError = require("../utils/AppError");
const { uploadToCloudinary } = require("../middleware/upload");

// @desc    Upload one or more product images to Cloudinary
// @route   POST /api/uploads
// @access  Private/Admin
const uploadImages = asyncHandler(async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next(
      new AppError("Please select at least one image to upload.", 400),
    );
  }

  const uploadPromises = req.files.map((file) =>
    uploadToCloudinary(file, { folder: "plated-house/products" }),
  );

  const urls = await Promise.all(uploadPromises);

  res.status(201).json({ success: true, urls });
});

module.exports = { uploadImages };
