const formatMoney = (amount = 0) => `$${Number(amount).toFixed(2)}`;

const layout = (innerHtml, preheader = '') => `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background-color:#fcf9f8;font-family:Georgia,'Times New Roman',serif;">
    <span style="display:none;font-size:1px;color:#fcf9f8;">${preheader}</span>
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#fcf9f8;padding:32px 0;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e2e1;">
            <tr>
              <td style="background:linear-gradient(135deg,#d4af37,#DEC631,#d4af37);padding:28px 32px;text-align:center;">
                <span style="font-size:24px;font-weight:bold;color:#241a00;letter-spacing:1px;">✦ PLATED HOUSE ✦</span>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;color:#1c1b1b;font-family:Arial,sans-serif;">
                ${innerHtml}
              </td>
            </tr>
            <tr>
              <td style="background-color:#f6f3f2;padding:20px 32px;text-align:center;color:#615e57;font-family:Arial,sans-serif;font-size:12px;">
                © ${new Date().getFullYear()} Plated House. Crafted for the Ethereal.<br/>
                Questions? Reply to this email or visit our Contact page.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;

const itemsTable = (items) => `
  <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:16px 0;font-family:Arial,sans-serif;font-size:14px;">
    ${items
      .map(
        (item) => `
      <tr style="border-bottom:1px solid #e5e2e1;">
        <td style="padding:10px 0;color:#1c1b1b;">${item.name}${item.size ? ` (Size: ${item.size})` : ''}<br/>
          <span style="color:#615e57;font-size:12px;">Qty: ${item.quantity}</span>
        </td>
        <td style="padding:10px 0;text-align:right;color:#1c1b1b;">${formatMoney(item.price * item.quantity)}</td>
      </tr>`
      )
      .join('')}
  </table>
`;

const totalsBlock = (order) => `
  <table width="100%" cellpadding="0" cellspacing="0" style="font-family:Arial,sans-serif;font-size:14px;color:#1c1b1b;">
    <tr><td>Subtotal</td><td align="right">${formatMoney(order.itemsPrice)}</td></tr>
    ${order.discount ? `<tr><td>Discount${order.couponCode ? ` (${order.couponCode})` : ''}</td><td align="right">-${formatMoney(order.discount)}</td></tr>` : ''}
    <tr><td>Shipping</td><td align="right">${order.shippingPrice === 0 ? 'Free' : formatMoney(order.shippingPrice)}</td></tr>
    <tr><td>Tax</td><td align="right">${formatMoney(order.taxPrice)}</td></tr>
    <tr style="font-weight:bold;font-size:16px;border-top:1px solid #e5e2e1;">
      <td style="padding-top:8px;">Total</td><td align="right" style="padding-top:8px;">${formatMoney(order.totalPrice)}</td>
    </tr>
  </table>
`;

const orderConfirmationEmail = (order) => {
  const subject = `Order Confirmed - ${order.orderNumber} | Plated House`;
  const inner = `
    <h2 style="font-family:Georgia,serif;color:#735c00;margin-top:0;">Thank you for your order!</h2>
    <p>Hi ${order.shippingAddress.fullName},</p>
    <p>We're delighted to confirm your order <strong>${order.orderNumber}</strong>. Here's a summary of what's on its way to you:</p>
    ${itemsTable(order.items)}
    ${totalsBlock(order)}
    <p style="margin-top:24px;"><strong>Shipping to:</strong><br/>
      ${order.shippingAddress.line1}${order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}<br/>
      ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}<br/>
      ${order.shippingAddress.country}
    </p>
    <p><strong>Payment Method:</strong> ${order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online Payment (Razorpay)'}</p>
    <p style="color:#615e57;font-size:13px;">We'll send you another note as soon as your order ships.</p>
  `;
  return { subject, html: layout(inner, `Your Plated House order ${order.orderNumber} is confirmed.`) };
};

const paymentConfirmationEmail = (order) => {
  const subject = `Payment Received - ${order.orderNumber} | Plated House`;
  const inner = `
    <h2 style="font-family:Georgia,serif;color:#735c00;margin-top:0;">Payment received ✦</h2>
    <p>Hi ${order.shippingAddress.fullName},</p>
    <p>We've successfully received your payment of <strong>${formatMoney(order.totalPrice)}</strong> for order <strong>${order.orderNumber}</strong>. Your pieces are now being prepared with care.</p>
    ${itemsTable(order.items)}
    ${totalsBlock(order)}
    <p style="color:#615e57;font-size:13px;margin-top:24px;">You can track the status of your order anytime from your Plated House account.</p>
  `;
  return { subject, html: layout(inner, `Payment confirmed for order ${order.orderNumber}.`) };
};

const orderStatusUpdateEmail = (order) => {
  const subject = `Order ${order.orderNumber} is now ${order.status} | Plated House`;
  const inner = `
    <h2 style="font-family:Georgia,serif;color:#735c00;margin-top:0;">Order Update</h2>
    <p>Hi ${order.shippingAddress.fullName},</p>
    <p>Your order <strong>${order.orderNumber}</strong> status has changed to: <strong>${order.status}</strong>.</p>
    ${order.status === 'Shipped' ? '<p>Your beautiful pieces are on their way!</p>' : ''}
    ${order.status === 'Delivered' ? '<p>We hope you adore your new pieces. Thank you for shopping with Plated House.</p>' : ''}
    <p style="color:#615e57;font-size:13px;">Sign in to your account anytime to view full order details.</p>
  `;
  return { subject, html: layout(inner, `Order ${order.orderNumber} is now ${order.status}.`) };
};

module.exports = { orderConfirmationEmail, paymentConfirmationEmail, orderStatusUpdateEmail };
