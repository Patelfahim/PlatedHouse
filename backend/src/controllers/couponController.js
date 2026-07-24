const asyncHandler = require('express-async-handler');
const Coupon = require('../models/Coupon');
const AppError = require('../utils/AppError');

// @desc    Validate a coupon code against a cart total
// @route   POST /api/coupons/validate
// @access  Private
const validateCoupon = asyncHandler(async (req, res, next) => {
  const { code, orderTotal } = req.body;
  if (!code) return next(new AppError('Please provide a coupon code.', 400));

  const coupon = await Coupon.findOne({ code: code.toUpperCase() });
  if (!coupon) return next(new AppError('Invalid coupon code.', 404));

  const { valid, reason } = coupon.isValidForOrder(Number(orderTotal) || 0);
  if (!valid) return next(new AppError(reason, 400));

  const discount = coupon.calculateDiscount(Number(orderTotal) || 0);

  res.status(200).json({
    success: true,
    coupon: { code: coupon.code, type: coupon.type, value: coupon.value },
    discount,
  });
});

// ---------------- ADMIN ----------------

// @desc    Get all coupons (admin)
// @route   GET /api/coupons
// @access  Private/Admin
const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort('-createdAt');
  res.status(200).json({ success: true, coupons });
});

// @desc    Create coupon (admin)
// @route   POST /api/coupons
// @access  Private/Admin
const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ success: true, coupon });
});

// @desc    Update coupon (admin)
// @route   PUT /api/coupons/:id
// @access  Private/Admin
const updateCoupon = asyncHandler(async (req, res, next) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) return next(new AppError('Coupon not found.', 404));
  Object.assign(coupon, req.body);
  await coupon.save();
  res.status(200).json({ success: true, coupon });
});

// @desc    Delete coupon (admin)
// @route   DELETE /api/coupons/:id
// @access  Private/Admin
const deleteCoupon = asyncHandler(async (req, res, next) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) return next(new AppError('Coupon not found.', 404));
  await coupon.deleteOne();
  res.status(200).json({ success: true, message: 'Coupon deleted.' });
});

module.exports = { validateCoupon, getCoupons, createCoupon, updateCoupon, deleteCoupon };
