const crypto = require('crypto');
const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const AppError = require('../utils/AppError');
const sendEmail = require('../utils/sendEmail');
const { paymentConfirmationEmail } = require('../utils/emailTemplates');
const { getRazorpay, isRazorpayConfigured } = require('../config/razorpay');
const { awardPoints } = require('./loyaltyController');

const CURRENCY = process.env.RAZORPAY_CURRENCY || 'INR';

// Marks an order as paid (idempotent) and sends the payment confirmation email.
const markOrderAsPaid = async (order, paymentResult) => {
  if (order.isPaid) return order; // already processed - avoid duplicate emails/side effects

  order.isPaid = true;
  order.paidAt = new Date();
  order.paymentResult = paymentResult;
  if (order.status === 'Pending') {
    order.status = 'Processing';
    order.statusHistory.push({ status: 'Processing', note: 'Payment confirmed via Razorpay' });
  }
  await order.save();

  // Award loyalty points for online payments
  const earned = await awardPoints(order.user?._id || order.user, order.totalPrice);
  if (earned > 0) {
    order.loyaltyPointsEarned = earned;
    await order.save();
  }

  const email = order.user?.email;
  if (email) {
    const { subject, html } = paymentConfirmationEmail(order);
    sendEmail({ to: email, subject, html }).catch((err) =>
      console.error('[Email] Failed to send payment confirmation:', err.message)
    );
  }

  return order;
};

// @desc    Create a Razorpay order for an existing (unpaid) order, ready to open in Razorpay Checkout
// @route   POST /api/payments/create-order
// @access  Private
const createRazorpayOrder = asyncHandler(async (req, res, next) => {
  if (!isRazorpayConfigured()) {
    return next(
      new AppError(
        'Online payments are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to the backend .env file, or choose Cash on Delivery.',
        503
      )
    );
  }

  const { orderId } = req.body;
  const order = await Order.findById(orderId);
  if (!order) return next(new AppError('Order not found.', 404));
  if (order.user.toString() !== req.user._id.toString()) {
    return next(new AppError('You do not have access to this order.', 403));
  }
  if (order.isPaid) {
    return next(new AppError('This order has already been paid for.', 400));
  }

  const razorpay = getRazorpay();

  // Razorpay amounts are in the smallest currency unit (e.g. paise for INR).
  const amountInSmallestUnit = Math.round(order.totalPrice * 100);

  const razorpayOrder = await razorpay.orders.create({
    amount: amountInSmallestUnit,
    currency: CURRENCY,
    receipt: order.orderNumber,
    notes: { orderId: order._id.toString(), orderNumber: order.orderNumber },
  });

  order.paymentResult = { id: razorpayOrder.id, status: 'created' };
  await order.save();

  res.status(200).json({
    success: true,
    keyId: process.env.RAZORPAY_KEY_ID,
    razorpayOrderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    orderId: order._id,
    orderNumber: order.orderNumber,
    name: req.user.name,
    email: req.user.email,
    contact: req.user.phone || '',
  });
});

// @desc    Verify a completed Razorpay payment's signature and mark the order paid
// @route   POST /api/payments/verify
// @access  Private
const verifyPayment = asyncHandler(async (req, res, next) => {
  if (!isRazorpayConfigured()) {
    return next(new AppError('Online payments are not configured.', 503));
  }

  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return next(new AppError('Missing payment verification details.', 400));
  }

  const order = await Order.findById(orderId).populate('user', 'name email');
  if (!order) return next(new AppError('Order not found.', 404));
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('You do not have access to this order.', 403));
  }

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const providedBuffer = Buffer.from(razorpay_signature);
  const expectedBuffer = Buffer.from(expectedSignature);
  const isValid =
    providedBuffer.length === expectedBuffer.length &&
    crypto.timingSafeEqual(providedBuffer, expectedBuffer);

  if (!isValid) {
    return next(
      new AppError('Payment verification failed. If you were charged, please contact support.', 400)
    );
  }

  await markOrderAsPaid(order, {
    id: razorpay_payment_id,
    status: 'captured',
    updateTime: new Date().toISOString(),
    email: order.user.email,
  });

  res.status(200).json({ success: true, order });
});

// @desc    Razorpay webhook - the authoritative source of truth for payment events
// @route   POST /api/payments/webhook
// @access  Public (signature-verified)
const handleWebhook = asyncHandler(async (req, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return res.status(503).send('Razorpay webhook secret is not configured.');
  }

  const signature = req.headers['x-razorpay-signature'];
  const expectedSignature = crypto.createHmac('sha256', webhookSecret).update(req.body).digest('hex');

  if (!signature || signature !== expectedSignature) {
    console.error('[Razorpay Webhook] Signature verification failed.');
    return res.status(400).send('Invalid webhook signature.');
  }

  const event = JSON.parse(req.body.toString());

  if (event.event === 'payment.captured') {
    const payment = event.payload?.payment?.entity;
    if (payment?.order_id) {
      const order = await Order.findOne({ 'paymentResult.id': payment.order_id }).populate(
        'user',
        'name email'
      );
      if (order) {
        await markOrderAsPaid(order, {
          id: payment.id,
          status: 'captured',
          updateTime: new Date().toISOString(),
          email: payment.email || order.user?.email,
        });
      }
    }
  }

  if (event.event === 'payment.failed') {
    // Logged for visibility only. The stale-order cleanup in orderController will
    // automatically cancel the order and restore stock if payment is never retried.
    console.warn('[Razorpay Webhook] Payment failed:', event.payload?.payment?.entity?.id);
  }

  res.status(200).json({ received: true });
});

module.exports = { createRazorpayOrder, verifyPayment, handleWebhook };
