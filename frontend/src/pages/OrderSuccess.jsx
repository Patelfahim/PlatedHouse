import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import Spinner from '../components/common/Spinner';
import { formatCurrency, formatDate, statusColors } from '../utils/format';

export default function OrderSuccess() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // By the time the shopper lands here, payment (if any) has already been
    // verified synchronously in Checkout.jsx via /payments/verify, so this
    // page simply loads the resulting order.
    (async () => {
      try {
        const { data } = await api.get(`/orders/${id}`);
        setOrder(data.order);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-container-max mx-auto px-margin-mobile py-unit-xl text-center">
        <Spinner fullScreen />
        <p className="font-body-md text-body-md text-on-surface-variant -mt-unit-lg">
          Confirming your order...
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-container-max mx-auto px-margin-mobile py-unit-xl text-center">
        <p className="font-body-lg text-body-lg text-error mb-unit-md">
          {error || 'Order not found.'}
        </p>
        <Link to="/" className="shiny-gold-gradient text-white px-7 py-3 rounded-full font-label-md text-label-md">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-margin-mobile py-unit-xl text-center">
      <span className="material-symbols-outlined text-6xl text-green-500 mb-unit-md">
        check_circle
      </span>
      <h1 className="font-headline-lg text-headline-lg text-on-surface mb-unit-sm">
        {order.isPaid || order.paymentMethod === 'COD' ? 'Order Confirmed!' : 'Order Received'}
      </h1>
      <p className="font-body-lg text-body-lg text-on-surface-variant mb-unit-lg">
        Thank you for shopping with Plated House. A confirmation email is on its way to you.
      </p>

      <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg text-left">
        <div className="flex justify-between items-center mb-unit-md pb-unit-md border-b border-outline-variant/30">
          <div>
            <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70">Order Number</p>
            <p className="font-headline-md text-headline-md text-primary">{order.orderNumber}</p>
          </div>
          <span className={`font-label-sm text-label-sm px-3 py-1 rounded-full ${statusColors[order.status]}`}>
            {order.status}
          </span>
        </div>

        <div className="flex flex-col gap-3 mb-unit-md">
          {order.items.map((item) => (
            <div key={item.product} className="flex justify-between font-body-md text-sm">
              <span className="text-on-surface-variant">
                {item.name} × {item.quantity}
              </span>
              <span className="text-on-surface">{formatCurrency(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="flex justify-between font-label-md text-label-md text-on-surface border-t border-outline-variant/30 pt-unit-sm">
          <span>Total Paid</span>
          <span>{formatCurrency(order.totalPrice)}</span>
        </div>

        <p className="font-body-md text-sm text-on-surface-variant mt-unit-md">
          <strong>Payment:</strong> {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online (Razorpay)'} ·{' '}
          {order.isPaid ? `Paid on ${formatDate(order.paidAt)}` : 'Payment pending'}
        </p>
        <p className="font-body-md text-sm text-on-surface-variant mt-1">
          <strong>Shipping to:</strong> {order.shippingAddress.line1}, {order.shippingAddress.city},{' '}
          {order.shippingAddress.state} {order.shippingAddress.postalCode}
        </p>
      </div>

      <div className="flex flex-wrap gap-unit-md justify-center mt-unit-lg">
        <Link to="/account/orders" className="border border-primary text-primary px-7 py-3 rounded-full font-label-md text-label-md hover:bg-primary/5">
          View My Orders
        </Link>
        <Link to="/shop" className="shiny-gold-gradient text-white px-7 py-3 rounded-full font-label-md text-label-md">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
