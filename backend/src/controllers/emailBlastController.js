const asyncHandler = require('express-async-handler');
const { Newsletter } = require('../models/Contact');
const AppError = require('../utils/AppError');
const sendEmail = require('../utils/sendEmail');

// @desc    Send a marketing email blast to all newsletter subscribers
// @route   POST /api/admin/email-blast
// @access  Private/Admin
const sendEmailBlast = asyncHandler(async (req, res, next) => {
  const { subject, html, text, previewText } = req.body;
  if (!subject?.trim() || !html?.trim()) {
    return next(new AppError('Subject and HTML body are required.', 400));
  }

  const subscribers = await Newsletter.find().select('email');
  if (subscribers.length === 0) {
    return res.status(200).json({
      success: true,
      message: 'No subscribers to send to yet.',
      sent: 0,
    });
  }

  // Send in batches of 50 to avoid overwhelming the SMTP server
  const BATCH_SIZE = 50;
  let sent = 0;
  let failed = 0;

  const wrappedHtml = `
    <!DOCTYPE html><html><body style="margin:0;padding:0;background:#fcf9f8;font-family:Arial,sans-serif;">
    ${previewText ? `<span style="display:none;font-size:1px;color:#fcf9f8;">${previewText}</span>` : ''}
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#fcf9f8;padding:32px 0;">
      <tr><td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;border:1px solid #e5e2e1;overflow:hidden;">
          <tr><td style="background:linear-gradient(135deg,#d4af37,#ffe088,#d4af37);padding:24px;text-align:center;">
            <span style="font-size:22px;font-weight:bold;color:#241a00;">✦ PLATED HOUSE ✦</span>
          </td></tr>
          <tr><td style="padding:32px;">${html}</td></tr>
          <tr><td style="background:#f6f3f2;padding:16px;text-align:center;color:#615e57;font-size:12px;">
            © ${new Date().getFullYear()} Plated House. All rights reserved.
          </td></tr>
        </table>
      </td></tr>
    </table></body></html>
  `;

  for (let i = 0; i < subscribers.length; i += BATCH_SIZE) {
    const batch = subscribers.slice(i, i + BATCH_SIZE);
    await Promise.allSettled(
      batch.map((sub) =>
        sendEmail({ to: sub.email, subject, html: wrappedHtml, text })
          .then(() => { sent += 1; })
          .catch(() => { failed += 1; })
      )
    );
  }

  res.status(200).json({
    success: true,
    message: `Email blast complete. ${sent} sent, ${failed} failed.`,
    sent,
    failed,
    total: subscribers.length,
  });
});

// @desc    Get subscriber count
// @route   GET /api/admin/email-blast/stats
// @access  Private/Admin
const getBlastStats = asyncHandler(async (req, res) => {
  const count = await Newsletter.countDocuments();
  res.status(200).json({ success: true, subscriberCount: count });
});

module.exports = { sendEmailBlast, getBlastStats };
