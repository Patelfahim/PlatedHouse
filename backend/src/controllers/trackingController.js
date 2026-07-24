const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const AppError = require('../utils/AppError');
const sendEmail = require('../utils/sendEmail');

const COURIER_TRACKING_BASES = {
  'India Post': 'https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx',
  Delhivery: 'https://www.delhivery.com/track/package/',
  BlueDart: 'https://www.bluedart.com/tracking',
  Ekart: 'https://ekartlogistics.com/shipmenttrack/',
  DTDC: 'https://www.dtdc.in/tracking.asp',
  Xpressbees: 'https://www.xpressbees.com/shipment/tracking',
  Shadowfax: 'https://tracker.shadowfax.in/',
  Shiprocket: 'https://shiprocket.co/tracking/',
  Other: '',
};

// @desc    Update tracking info on an order (admin)
// @route   PUT /api/orders/:id/tracking
// @access  Private/Admin
const updateTracking = asyncHandler(async (req, res, next) => {
  const { courier, number, url } = req.body;
  if (!courier || !number) {
    return next(new AppError('Courier name and tracking number are required.', 400));
  }

  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) return next(new AppError('Order not found.', 404));

  // Auto-build tracking URL if not explicitly provided
  const base = url || (COURIER_TRACKING_BASES[courier] ?? '');
  const resolvedUrl = base && !url ? `${base}${number}` : (url || `${base}${number}`);

  order.tracking = { courier, number, url: resolvedUrl, updatedAt: new Date() };

  // Auto-advance status to Shipped (if not already further along)
  if (['Pending', 'Processing'].includes(order.status)) {
    order.status = 'Shipped';
    order.statusHistory.push({
      status: 'Shipped',
      note: `Tracking added — ${courier}: ${number}`,
    });
  }

  await order.save();

  // Email the customer their tracking details
  if (order.user?.email) {
    const trackLink = resolvedUrl ? `<a href="${resolvedUrl}">${resolvedUrl}</a>` : '';
    await sendEmail({
      to: order.user.email,
      subject: `Your Plated House order ${order.orderNumber} has shipped! 🚚`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;">
          <div style="background:linear-gradient(135deg,#d4af37,#ffe088,#d4af37);padding:24px;text-align:center;">
            <span style="font-size:22px;font-weight:bold;color:#241a00;">✦ PLATED HOUSE ✦</span>
          </div>
          <div style="padding:32px;color:#1c1b1b;">
            <h2 style="font-family:Georgia,serif;color:#735c00;">Your order is on its way!</h2>
            <p>Hi ${order.user.name || 'there'},</p>
            <p>Great news — your order <strong>${order.orderNumber}</strong> has been shipped.</p>
            <table style="border-collapse:collapse;margin:16px 0;width:100%;">
              <tr style="background:#f6f3f2;">
                <td style="padding:10px;font-weight:bold;">Courier</td>
                <td style="padding:10px;">${courier}</td>
              </tr>
              <tr>
                <td style="padding:10px;font-weight:bold;">Tracking Number</td>
                <td style="padding:10px;font-weight:bold;color:#735c00;">${number}</td>
              </tr>
              ${resolvedUrl ? `<tr style="background:#f6f3f2;"><td style="padding:10px;font-weight:bold;">Track Online</td><td style="padding:10px;">${trackLink}</td></tr>` : ''}
            </table>
            <p style="color:#615e57;font-size:13px;">Your beautifully crafted pieces are on their way. Thank you for choosing Plated House.</p>
          </div>
          <div style="background:#f6f3f2;padding:16px;text-align:center;color:#615e57;font-size:12px;">
            © ${new Date().getFullYear()} Plated House. Crafted for the Ethereal.
          </div>
        </div>
      `,
    }).catch((err) => console.error('[Email] Tracking email failed:', err.message));
  }

  res.status(200).json({ success: true, order });
});

// @desc    Get available couriers list (for admin dropdown)
// @route   GET /api/orders/couriers
// @access  Private/Admin
const getCouriers = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, couriers: Object.keys(COURIER_TRACKING_BASES) });
});

module.exports = { updateTracking, getCouriers };
