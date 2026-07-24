const asyncHandler = require('express-async-handler');
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const AppError = require('../utils/AppError');

// @desc    Get reviews for a product
// @route   GET /api/products/:productId/reviews
// @access  Public
const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .sort('-createdAt')
    .populate('user', 'name avatar');
  res.status(200).json({ success: true, count: reviews.length, reviews });
});

// @desc    Create a review for a product
// @route   POST /api/products/:productId/reviews
// @access  Private
const createReview = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  const { rating, comment } = req.body;

  const product = await Product.findById(productId);
  if (!product) return next(new AppError('Product not found.', 404));

  const alreadyReviewed = await Review.findOne({ product: productId, user: req.user._id });
  if (alreadyReviewed) {
    return next(new AppError('You have already reviewed this product.', 409));
  }

  const verifiedPurchase = !!(await Order.findOne({
    user: req.user._id,
    'items.product': productId,
    status: { $in: ['Delivered', 'Shipped', 'Processing'] },
  }));

  const review = await Review.create({
    product: productId,
    user: req.user._id,
    name: req.user.name,
    rating,
    comment,
    verifiedPurchase,
  });

  await Review.recalculateProductRating(product._id);

  res.status(201).json({ success: true, review });
});

// @desc    Update own review
// @route   PUT /api/reviews/:id
// @access  Private
const updateReview = asyncHandler(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(new AppError('Review not found.', 404));
  if (review.user.toString() !== req.user._id.toString()) {
    return next(new AppError('You can only edit your own reviews.', 403));
  }

  review.rating = req.body.rating ?? review.rating;
  review.comment = req.body.comment ?? review.comment;
  await review.save();
  await Review.recalculateProductRating(review.product);

  res.status(200).json({ success: true, review });
});

// @desc    Delete a review (own or admin)
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = asyncHandler(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(new AppError('Review not found.', 404));

  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('You can only delete your own reviews.', 403));
  }

  const productId = review.product;
  await review.deleteOne();
  await Review.recalculateProductRating(productId);

  res.status(200).json({ success: true, message: 'Review deleted.' });
});

module.exports = { getProductReviews, createReview, updateReview, deleteReview };
