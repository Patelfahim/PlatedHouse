const asyncHandler = require('express-async-handler');
const BespokeRequest = require('../models/BespokeRequest');
const AppError = require('../utils/AppError');
const sendEmail = require('../utils/sendEmail');

const brandedEmail = (inner) => `
<!DOCTYPE html><html><body style="margin:0;padding:0;background:#fcf9f8;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#fcf9f8;padding:32px 0;">
  <tr><td align="center">
    <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;border:1px solid #e5e2e1;overflow:hidden;">
      <tr><td style="background:linear-gradient(135deg,#d4af37,#ffe088,#d4af37);padding:24px;text-align:center;">
        <span style="font-size:22px;font-weight:bold;color:#241a00;">✦ PLATED HOUSE ✦</span>
      </td></tr>
      <tr><td style="padding:32px;color:#1c1b1b;">${inner}</td></tr>
      <tr><td style="background:#f6f3f2;padding:16px;text-align:center;color:#615e57;font-size:12px;">
        © ${new Date().getFullYear()} Plated House. Crafted for the Ethereal.
      </td></tr>
    </table>
  </td></tr>
</table></body></html>`;

// @desc    Submit a bespoke commission request
// @route   POST /api/bespoke
// @access  Public (users or guests)
const submitRequest = asyncHandler(async (req, res) => {
  const { guestName, guestEmail, guestPhone, ...rest } = req.body;

  const payload = { ...rest };
  if (req.user) {
    payload.user = req.user._id;
  } else {
    if (!guestName || !guestEmail)
      throw new AppError('Name and email are required for guest submissions.', 400);
    payload.guestName = guestName;
    payload.guestEmail = guestEmail;
    payload.guestPhone = guestPhone || '';
  }

  const request = await BespokeRequest.create(payload);

  // Confirmation email
  const recipientEmail = req.user?.email || guestEmail;
  const recipientName = req.user?.name || guestName;
  if (recipientEmail) {
    await sendEmail({
      to: recipientEmail,
      subject: `Bespoke Request Received — ${request.requestNumber} | Plated House`,
      html: brandedEmail(`
        <h2 style="font-family:Georgia,serif;color:#735c00;">We received your bespoke request ✦</h2>
        <p>Hi ${recipientName},</p>
        <p>Thank you for reaching out! Your bespoke jewellery commission request <strong>${request.requestNumber}</strong> has been received by our artisans.</p>
        <table style="border-collapse:collapse;margin:16px 0;width:100%;font-size:14px;">
          <tr style="background:#f6f3f2;"><td style="padding:10px;font-weight:bold;">Piece Type</td><td style="padding:10px;">${request.pieceType}</td></tr>
          <tr><td style="padding:10px;font-weight:bold;">Metal</td><td style="padding:10px;">${request.metal}</td></tr>
          <tr style="background:#f6f3f2;"><td style="padding:10px;font-weight:bold;">Budget Range</td><td style="padding:10px;">${request.budgetMin > 0 ? `$${request.budgetMin} – $${request.budgetMax}` : 'Flexible'}</td></tr>
          <tr><td style="padding:10px;font-weight:bold;">Occasion</td><td style="padding:10px;">${request.occasion || '—'}</td></tr>
        </table>
        <p>Our team will review your vision and send a detailed quote within <strong>2–3 business days</strong>. We'll email you at this address.</p>
        <p style="color:#615e57;font-size:13px;">Questions? Reply to this email or contact us at hello@platedhouse.com</p>
      `),
    }).catch(console.error);
  }

  res.status(201).json({ success: true, request });
});

// @desc    Get logged-in user's own bespoke requests
// @route   GET /api/bespoke/my-requests
// @access  Private
const getMyRequests = asyncHandler(async (req, res) => {
  const requests = await BespokeRequest.find({ user: req.user._id }).sort('-createdAt');
  res.status(200).json({ success: true, requests });
});

// @desc    Get a single bespoke request
// @route   GET /api/bespoke/:id
// @access  Private
const getRequest = asyncHandler(async (req, res, next) => {
  const request = await BespokeRequest.findById(req.params.id).populate('user', 'name email');
  if (!request) return next(new AppError('Request not found.', 404));

  const isOwner = request.user?._id?.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    return next(new AppError('You do not have access to this request.', 403));
  }
  res.status(200).json({ success: true, request });
});

// @desc    Admin: get all bespoke requests
// @route   GET /api/bespoke
// @access  Private/Admin
const getAllRequests = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = 15;
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.keyword) {
    const r = new RegExp(req.query.keyword, 'i');
    filter.$or = [{ requestNumber: r }, { guestEmail: r }, { pieceType: r }];
  }

  const total = await BespokeRequest.countDocuments(filter);
  const requests = await BespokeRequest.find(filter)
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('user', 'name email');

  res.status(200).json({
    success: true,
    count: total,
    page,
    pages: Math.ceil(total / limit) || 1,
    requests,
  });
});

// @desc    Admin: send a price quote for a bespoke request
// @route   PUT /api/bespoke/:id/quote
// @access  Private/Admin
const sendQuote = asyncHandler(async (req, res, next) => {
  const { amount, notes, validUntilDays = 7, adminNotes } = req.body;
  if (!amount || amount <= 0) return next(new AppError('Quote amount is required.', 400));

  const request = await BespokeRequest.findById(req.params.id).populate('user', 'name email');
  if (!request) return next(new AppError('Request not found.', 404));

  const validUntil = new Date(Date.now() + validUntilDays * 24 * 60 * 60 * 1000);
  request.quote = { amount, notes: notes || '', validUntil, sentAt: new Date() };
  request.status = 'Quote Sent';
  request.adminNotes = adminNotes || request.adminNotes;
  request.statusHistory.push({ status: 'Quote Sent', note: `Quote of $${amount} sent.` });
  await request.save();

  const recipientEmail = request.user?.email || request.guestEmail;
  const recipientName = request.user?.name || request.guestName;
  if (recipientEmail) {
    await sendEmail({
      to: recipientEmail,
      subject: `Your Bespoke Quote is Ready — ${request.requestNumber} | Plated House`,
      html: brandedEmail(`
        <h2 style="font-family:Georgia,serif;color:#735c00;">Your bespoke quote is ready ✦</h2>
        <p>Hi ${recipientName},</p>
        <p>Our artisans have reviewed your bespoke commission request <strong>${request.requestNumber}</strong> and we're delighted to share a quote:</p>
        <div style="background:#f6f3f2;border-left:4px solid #d4af37;padding:20px;margin:20px 0;border-radius:4px;">
          <p style="font-size:28px;font-weight:bold;color:#735c00;margin:0;">$${amount.toFixed(2)}</p>
          <p style="color:#615e57;margin:4px 0 0;">${notes || ''}</p>
        </div>
        <p><strong>Quote valid until:</strong> ${validUntil.toDateString()}</p>
        <p>Please log in to your Plated House account to <strong>Accept</strong> or <strong>Decline</strong> this quote. If you have questions, simply reply to this email.</p>
        <p style="color:#615e57;font-size:13px;">Once accepted, our artisans will begin crafting your piece within 3–5 business days.</p>
      `),
    }).catch(console.error);
  }

  res.status(200).json({ success: true, request });
});

// @desc    Customer accepts or rejects a quote
// @route   PUT /api/bespoke/:id/respond
// @access  Private
const respondToQuote = asyncHandler(async (req, res, next) => {
  const { accept } = req.body; // boolean
  const request = await BespokeRequest.findById(req.params.id).populate('user', 'name email');
  if (!request) return next(new AppError('Request not found.', 404));
  if (request.user?._id?.toString() !== req.user._id.toString()) {
    return next(new AppError('You do not have access to this request.', 403));
  }
  if (request.status !== 'Quote Sent') {
    return next(new AppError('No pending quote to respond to.', 400));
  }
  if (request.quote.validUntil && request.quote.validUntil < new Date()) {
    return next(new AppError('This quote has expired. Please contact us for a new one.', 400));
  }

  const newStatus = accept ? 'Quote Accepted' : 'Quote Rejected';
  request.status = newStatus;
  request.statusHistory.push({ status: newStatus, note: accept ? 'Customer accepted quote.' : 'Customer rejected quote.' });
  await request.save();

  res.status(200).json({ success: true, request });
});

// @desc    Admin: update bespoke request status
// @route   PUT /api/bespoke/:id/status
// @access  Private/Admin
const updateStatus = asyncHandler(async (req, res, next) => {
  const { status, note } = req.body;
  const valid = ['Pending', 'Under Review', 'Quote Sent', 'Quote Accepted', 'Quote Rejected', 'In Production', 'Completed', 'Cancelled'];
  if (!valid.includes(status)) return next(new AppError('Invalid status.', 400));

  const request = await BespokeRequest.findById(req.params.id);
  if (!request) return next(new AppError('Request not found.', 404));

  request.status = status;
  request.statusHistory.push({ status, note: note || '' });
  await request.save();

  res.status(200).json({ success: true, request });
});

module.exports = {
  submitRequest,
  getMyRequests,
  getRequest,
  getAllRequests,
  sendQuote,
  respondToQuote,
  updateStatus,
};
