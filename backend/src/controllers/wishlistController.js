const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

// @desc    Get logged-in user's wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'wishlist',
    populate: { path: 'category', select: 'name slug' },
  });
  res.status(200).json({ success: true, wishlist: user.wishlist });
});

// @desc    Toggle a product in/out of the wishlist
// @route   POST /api/wishlist/:productId
// @access  Private
const toggleWishlist = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.productId);
  if (!product) return next(new AppError('Product not found.', 404));

  const user = await User.findById(req.user._id);
  const index = user.wishlist.findIndex((id) => id.toString() === req.params.productId);

  let added;
  if (index > -1) {
    user.wishlist.splice(index, 1);
    added = false;
  } else {
    user.wishlist.push(product._id);
    added = true;
  }

  await user.save();
  res.status(200).json({
    success: true,
    added,
    message: added ? 'Added to wishlist.' : 'Removed from wishlist.',
    wishlist: user.wishlist,
  });
});

module.exports = { getWishlist, toggleWishlist };
