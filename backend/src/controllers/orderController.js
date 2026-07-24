const asyncHandler = require("express-async-handler");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const sendEmail = require("../utils/sendEmail");
const {
  orderConfirmationEmail,
  orderStatusUpdateEmail,
} = require("../utils/emailTemplates");

const { awardPoints, deductPoints } = require("./loyaltyController");

const FREE_SHIPPING_THRESHOLD = 150;
const STANDARD_SHIPPING = 12;
const TAX_RATE = 0.05;
const PENDING_PAYMENT_EXPIRY_MS = 60 * 60 * 1000; // 1 hour

// Auto-cancels a user's stale, unpaid online-payment orders and restores their stock.
// Runs as a lightweight housekeeping step before placing a new order.
const expireStalePendingOrders = async (userId) => {
  const staleOrders = await Order.find({
    user: userId,
    paymentMethod: "Online",
    isPaid: false,
    status: "Pending",
    createdAt: { $lt: new Date(Date.now() - PENDING_PAYMENT_EXPIRY_MS) },
  });

  await Promise.all(
    staleOrders.map(async (order) => {
      order.status = "Cancelled";
      order.cancelReason = "Payment was not completed in time.";
      order.statusHistory.push({
        status: "Cancelled",
        note: order.cancelReason,
      });
      await order.save();
      await Promise.all(
        order.items.map((item) =>
          Product.findByIdAndUpdate(item.product, {
            $inc: { stock: item.quantity, sold: -item.quantity },
          }),
        ),
      );
    }),
  );
};

// @desc    Create a new order from cart items (prices recalculated server-side for security)
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req, res, next) => {
  const { items, shippingAddress, paymentMethod, couponCode } = req.body;

  if (!items || items.length === 0) {
    return next(new AppError("Your cart is empty.", 400));
  }
  if (!shippingAddress) {
    return next(new AppError("A shipping address is required.", 400));
  }

  await expireStalePendingOrders(req.user._id);

  const orderItems = [];
  let itemsPrice = 0;

  for (const cartItem of items) {
    const product = await Product.findById(cartItem.productId);
    if (!product || !product.isActive) {
      return next(
        new AppError(`A product in your cart is no longer available.`, 400),
      );
    }
    if (product.stock < cartItem.quantity) {
      return next(
        new AppError(
          `Only ${product.stock} unit(s) of "${product.name}" left in stock.`,
          400,
        ),
      );
    }

    // Use flash sale price if active and not expired
    const now = new Date();
    const flashActive =
      product.flashSale?.isActive &&
      product.flashSale?.endsAt &&
      new Date(product.flashSale.endsAt) > now;
    const effectivePrice = flashActive
      ? product.flashSale.salePrice
      : product.price;

    const lineTotal = effectivePrice * cartItem.quantity;
    itemsPrice += lineTotal;

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0] || "",
      price: effectivePrice,
      quantity: cartItem.quantity,
      size: cartItem.size || "",
    });
  }

  let discount = 0;
  let appliedCouponCode = "";
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
    if (coupon) {
      const { valid } = coupon.isValidForOrder(itemsPrice);
      if (valid) {
        discount = coupon.calculateDiscount(itemsPrice);
        appliedCouponCode = coupon.code;
        coupon.usedCount += 1;
        await coupon.save();
      }
    }
  }

  // Loyalty points redemption
  let loyaltyDiscount = 0;
  let loyaltyPointsUsed = 0;
  if (req.body.loyaltyPointsToRedeem && req.body.loyaltyPointsToRedeem >= 100) {
    const POINTS_VALUE = Number(process.env.LOYALTY_POINTS_VALUE) || 0.1;
    const freshUser = await User.findById(req.user._id).select("loyaltyPoints");
    const maxRedeemable = Math.min(
      req.body.loyaltyPointsToRedeem,
      freshUser.loyaltyPoints,
    );
    loyaltyDiscount = Math.min(
      +(maxRedeemable * POINTS_VALUE).toFixed(2),
      itemsPrice - discount,
    );
    loyaltyPointsUsed = maxRedeemable;
  }
  const totalDiscount = discount + loyaltyDiscount;

  const shippingPrice =
    itemsPrice - totalDiscount >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING;
  const taxPrice =
    Math.round((itemsPrice - totalDiscount) * TAX_RATE * 100) / 100;
  const totalPrice = Math.max(
    itemsPrice - totalDiscount + shippingPrice + taxPrice,
    0,
  );

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    paymentMethod: paymentMethod || "COD",
    itemsPrice,
    shippingPrice,
    taxPrice,
    discount,
    couponCode: appliedCouponCode,
    discount: totalDiscount,
    loyaltyPointsEarned: 0,
    loyaltyPointsRedeemed: loyaltyPointsUsed,
    totalPrice,
    isPaid: false,
  });

  // Decrement stock & increment sold count
  await Promise.all(
    orderItems.map((item) =>
      Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, sold: item.quantity },
      }),
    ),
  );

  // Award & deduct loyalty points
  if (loyaltyPointsUsed > 0) {
    await deductPoints(req.user._id, loyaltyPointsUsed);
  }
  if (order.paymentMethod === "COD") {
    const earned = await awardPoints(req.user._id, order.totalPrice);
    order.loyaltyPointsEarned = earned;
    await order.save();
  }

  // For Cash on Delivery there is no payment step - confirm the order by email right away.
  // Online orders are confirmed once Razorpay reports successful payment (see paymentController).
  if (order.paymentMethod === "COD") {
    const { subject, html } = orderConfirmationEmail(order);
    sendEmail({ to: req.user.email, subject, html }).catch((err) =>
      console.error("[Email] Failed to send order confirmation:", err.message),
    );
  }

  res.status(201).json({ success: true, order });
});

// @desc    Get logged-in user's orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort("-createdAt");
  res.status(200).json({ success: true, count: orders.length, orders });
});

// @desc    Get a single order (owner or admin)
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email phone",
  );
  if (!order) return next(new AppError("Order not found.", 404));

  if (
    order.user._id.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    return next(new AppError("You do not have access to this order.", 403));
  }

  res.status(200).json({ success: true, order });
});

// @desc    Cancel an order (owner, only if still Pending/Processing)
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) return next(new AppError("Order not found.", 404));

  if (
    order.user.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    return next(new AppError("You do not have access to this order.", 403));
  }
  if (!["Pending", "Processing"].includes(order.status)) {
    return next(
      new AppError(
        `Orders that are "${order.status}" can no longer be cancelled.`,
        400,
      ),
    );
  }

  order.status = "Cancelled";
  order.cancelReason = req.body.reason || "Cancelled by customer";
  order.statusHistory.push({ status: "Cancelled", note: order.cancelReason });
  await order.save();

  // Restore stock
  await Promise.all(
    order.items.map((item) =>
      Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, sold: -item.quantity },
      }),
    ),
  );

  res.status(200).json({ success: true, order });
});

// ---------------- ADMIN ----------------

// @desc    Get all orders (admin)
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
  const filter = {};

  if (req.query.status) filter.status = req.query.status;
  if (req.query.keyword) {
    const regex = new RegExp(req.query.keyword, "i");
    filter.orderNumber = regex;
  }

  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .sort("-createdAt")
    .skip((page - 1) * limit)
    .limit(limit)
    .populate("user", "name email");

  res.status(200).json({
    success: true,
    count: total,
    page,
    pages: Math.ceil(total / limit) || 1,
    orders,
  });
});

// @desc    Update order status (admin)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email",
  );
  if (!order) return next(new AppError("Order not found.", 404));

  const { status, note } = req.body;
  const validStatuses = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];
  if (!validStatuses.includes(status)) {
    return next(new AppError("Invalid order status.", 400));
  }

  // Restore stock if moving into Cancelled from a non-cancelled state
  if (status === "Cancelled" && order.status !== "Cancelled") {
    await Promise.all(
      order.items.map((item) =>
        Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity, sold: -item.quantity },
        }),
      ),
    );
  }

  order.status = status;
  order.statusHistory.push({ status, note: note || "" });

  if (status === "Delivered") {
    order.isDelivered = true;
    order.deliveredAt = new Date();
    order.isPaid = true;
    if (!order.paidAt) order.paidAt = new Date();
  }

  await order.save();

  if (
    ["Shipped", "Delivered", "Cancelled"].includes(status) &&
    order.user?.email
  ) {
    const { subject, html } = orderStatusUpdateEmail(order);
    sendEmail({ to: order.user.email, subject, html }).catch((err) =>
      console.error("[Email] Failed to send status update:", err.message),
    );
  }

  res.status(200).json({ success: true, order });
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getOrders,
  updateOrderStatus,
};
