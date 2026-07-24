const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const Order = require("../models/Order");
const AppError = require("../utils/AppError");

const POINTS_PER_HUNDRED_INR =
  Number(process.env.LOYALTY_POINTS_PER_HUNDRED_INR) || 1; // 1 point per ₹100
const POINTS_REDEMPTION_VALUE = Number(process.env.LOYALTY_POINTS_VALUE) || 0.1; // ₹0.1 per point
const MINIMUM_POINTS_TO_REDEEM = 100;

// @desc    Get logged-in user's loyalty points
// @route   GET /api/loyalty/balance
// @access  Private
const getBalance = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("loyaltyPoints");
  res.status(200).json({
    success: true,
    points: user.loyaltyPoints,
    inrValue: +(user.loyaltyPoints * POINTS_REDEMPTION_VALUE).toFixed(2),
    pointsPerHundredInr: POINTS_PER_HUNDRED_INR,
    pointValue: POINTS_REDEMPTION_VALUE,
    minimumPointsToRedeem: MINIMUM_POINTS_TO_REDEEM,
  });
});

// @desc    Calculate discount if user redeems points at checkout
// @route   POST /api/loyalty/redeem
// @access  Private
const calculateRedeem = asyncHandler(async (req, res, next) => {
  const { pointsToRedeem, orderTotal } = req.body;
  const user = await User.findById(req.user._id);

  if (pointsToRedeem > user.loyaltyPoints) {
    return next(
      new AppError(
        `You only have ${user.loyaltyPoints} points available.`,
        400,
      ),
    );
  }
  if (pointsToRedeem < MINIMUM_POINTS_TO_REDEEM) {
    return next(
      new AppError(
        `Minimum ${MINIMUM_POINTS_TO_REDEEM} points required to redeem.`,
        400,
      ),
    );
  }
  const discount = +Math.min(
    pointsToRedeem * POINTS_REDEMPTION_VALUE,
    orderTotal,
  ).toFixed(2);
  res.status(200).json({ success: true, discount, pointsUsed: pointsToRedeem });
});

// Award loyalty points after a paid order (called internally from orderController)
const awardPoints = async (userId, orderTotal) => {
  const points = Math.floor(orderTotal / 100) * POINTS_PER_HUNDRED_INR;
  if (points <= 0) return 0;
  await User.findByIdAndUpdate(userId, { $inc: { loyaltyPoints: points } });
  return points;
};

// Deduct loyalty points after successful redemption (called internally)
const deductPoints = async (userId, points) => {
  await User.findByIdAndUpdate(userId, { $inc: { loyaltyPoints: -points } });
};

// @desc    Admin adjusts a user's loyalty points manually
// @route   PUT /api/loyalty/admin/:userId
// @access  Private/Admin
const adminAdjust = asyncHandler(async (req, res, next) => {
  const { delta, note } = req.body;
  const user = await User.findById(req.params.userId);
  if (!user) return next(new AppError("User not found.", 404));
  user.loyaltyPoints = Math.max(0, user.loyaltyPoints + (delta || 0));
  await user.save();
  res
    .status(200)
    .json({ success: true, loyaltyPoints: user.loyaltyPoints, note });
});

module.exports = {
  getBalance,
  calculateRedeem,
  awardPoints,
  deductPoints,
  adminAdjust,
};
