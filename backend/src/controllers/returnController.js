const asyncHandler = require("express-async-handler");
const Return = require("../models/Return");
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const sendEmail = require("../utils/sendEmail");

const RETURN_WINDOW_DAYS = Number(process.env.RETURN_WINDOW_DAYS) || 7;

// @desc    Customer submits a return request
// @route   POST /api/returns
// @access  Private
const createReturn = asyncHandler(async (req, res, next) => {
  const { orderId, reason, items } = req.body;

  const order = await Order.findById(orderId);
  if (!order) return next(new AppError("Order not found.", 404));
  if (order.user.toString() !== req.user._id.toString()) {
    return next(new AppError("You do not have access to this order.", 403));
  }
  if (order.status !== "Delivered") {
    return next(new AppError("Only delivered orders can be returned.", 400));
  }
  if (!order.deliveredAt) {
    return next(
      new AppError(
        "Order delivery date not recorded. Please contact support.",
        400,
      ),
    );
  }
  const daysSinceDelivery =
    (Date.now() - order.deliveredAt.getTime()) / (1000 * 60 * 60 * 24);
  if (daysSinceDelivery > RETURN_WINDOW_DAYS) {
    return next(
      new AppError(
        `Return window of ${RETURN_WINDOW_DAYS} days has passed. Please contact support.`,
        400,
      ),
    );
  }

  const existingReturn = await Return.findOne({ order: orderId });
  if (existingReturn) {
    return next(
      new AppError("A return request for this order already exists.", 409),
    );
  }

  const returnItems = items?.length
    ? items
    : order.items.map((i) => ({
        product: i.product,
        name: i.name,
        quantity: i.quantity,
      }));

  const returnRequest = await Return.create({
    order: orderId,
    user: req.user._id,
    items: returnItems,
    reason,
  });

  order.status = "Return Requested";
  order.statusHistory.push({ status: "Return Requested", note: reason });
  await order.save();

  res.status(201).json({ success: true, return: returnRequest });
});

// @desc    Get all returns (admin)
// @route   GET /api/returns
// @access  Private/Admin
const getReturns = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = 15;
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const total = await Return.countDocuments(filter);
  const returns = await Return.find(filter)
    .sort("-createdAt")
    .skip((page - 1) * limit)
    .limit(limit)
    .populate("user", "name email")
    .populate("order", "orderNumber totalPrice");

  res.status(200).json({
    success: true,
    count: total,
    page,
    pages: Math.ceil(total / limit) || 1,
    returns,
  });
});

// @desc    Get user's own returns
// @route   GET /api/returns/my-returns
// @access  Private
const getMyReturns = asyncHandler(async (req, res) => {
  const returns = await Return.find({ user: req.user._id })
    .sort("-createdAt")
    .populate("order", "orderNumber");
  res.status(200).json({ success: true, returns });
});

// @desc    Admin resolves a return request
// @route   PUT /api/returns/:id
// @access  Private/Admin
const resolveReturn = asyncHandler(async (req, res, next) => {
  const { status, adminNote, refundAmount } = req.body;
  const returnReq = await Return.findById(req.params.id)
    .populate("user", "name email")
    .populate("order", "orderNumber");
  if (!returnReq) return next(new AppError("Return request not found.", 404));

  returnReq.status = status;
  returnReq.adminNote = adminNote || "";
  if (refundAmount !== undefined) returnReq.refundAmount = refundAmount;
  if (["Approved", "Rejected", "Refunded", "Returned"].includes(status)) {
    returnReq.resolvedAt = new Date();
  }
  await returnReq.save();

  if (status === "Returned") {
    const order = await Order.findById(returnReq.order._id);
    if (order) {
      order.status = "Returned";
      order.statusHistory.push({
        status: "Returned",
        note: adminNote || "Return completed.",
      });
      await order.save();
    }
  }

  // Deduct loyalty points earned on this order when return is resolved positively
  if (["Approved", "Refunded", "Returned"].includes(status)) {
    try {
      const order = await Order.findById(returnReq.order._id);
      if (order && order.loyaltyPointsEarned > 0) {
        await User.findByIdAndUpdate(returnReq.user._id, {
          $inc: { loyaltyPoints: -order.loyaltyPointsEarned },
        });
      }
    } catch (err) {
      console.error("[Return] Failed to adjust loyalty points:", err.message);
    }
  }

  if (returnReq.user?.email) {
    const emailMap = {
      Approved: "Your return request has been approved.",
      Rejected: `Your return request was not approved. ${adminNote || ""}`,
      Refunded: `Your refund of ₹${refundAmount || 0} has been initiated.`,
      Returned: "Your return has been completed.",
    };
    const msg = emailMap[status];
    if (msg) {
      sendEmail({
        to: returnReq.user.email,
        subject: `Return Update — Order ${returnReq.order?.orderNumber} | Plated House`,
        html: `<div style="font-family:Arial,sans-serif;padding:32px;"><h2 style="color:#735c00;">Return Update</h2><p>Hi ${returnReq.user.name},</p><p>${msg}</p>${adminNote ? `<p><strong>Note from our team:</strong> ${adminNote}</p>` : ""}<p style="color:#615e57;font-size:13px;">Thank you for shopping with Plated House.</p></div>`,
      }).catch(console.error);
    }
  }

  res.status(200).json({ success: true, return: returnReq });
});

// @desc    Get return by order ID (user-facing)
// @route   GET /api/returns/order/:orderId
// @access  Private
const getReturnByOrder = asyncHandler(async (req, res, next) => {
  const returnReq = await Return.findOne({
    order: req.params.orderId,
    user: req.user._id,
  }).populate("order", "orderNumber status");

  if (!returnReq) {
    return res.status(200).json({ success: true, return: null });
  }

  res.status(200).json({ success: true, return: returnReq });
});

// @desc    Restock returned items back to store inventory (admin)
// @route   PUT /api/returns/:id/restock
// @access  Private/Admin
const restockReturn = asyncHandler(async (req, res, next) => {
  const returnReq = await Return.findById(req.params.id);
  if (!returnReq) return next(new AppError("Return request not found.", 404));

  if (returnReq.restocked) {
    return next(new AppError("Items have already been restocked.", 400));
  }

  // Restore each product's stock
  await Promise.all(
    returnReq.items.map(async (item) => {
      if (item.product && !item.restocked) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity, sold: -item.quantity },
        });
        item.restocked = true;
      }
    }),
  );

  returnReq.restocked = true;
  returnReq.restockedAt = new Date();
  await returnReq.save();

  res.status(200).json({ success: true, return: returnReq });
});

module.exports = {
  createReturn,
  getReturns,
  getMyReturns,
  resolveReturn,
  getReturnByOrder,
  restockReturn,
};
