import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Spinner from '../../components/common/Spinner';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate } from '../../utils/format';

export default function ReturnRequest() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/orders/${orderId}`)
      .then(({ data }) => {
        setOrder(data.order);
        setSelectedItems(data.order.items.map((i) => ({ product: i.product, name: i.name, quantity: i.quantity })));
      })
      .catch(() => navigate('/account/orders'))
      .finally(() => setLoading(false));
  }, [orderId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) { showToast('Please provide a reason for the return.', 'error'); return; }
    setSubmitting(true);
    try {
      await api.post('/returns', { orderId, reason, items: selectedItems });
      showToast('Return request submitted. We\'ll review it within 24–48 hours.', 'success');
      navigate('/account/orders');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner fullScreen />;
  if (!order) return null;

  const daysSinceDelivery = order.deliveredAt
    ? Math.floor((Date.now() - new Date(order.deliveredAt).getTime()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <div className="max-w-2xl mx-auto px-margin-mobile py-unit-xl">
      <Link to="/account/orders" className="font-label-sm text-label-sm text-primary hover:underline mb-4 inline-block">
        ← Back to Orders
      </Link>
      <h1 className="font-headline-lg text-headline-lg text-on-surface mb-unit-md">Request a Return</h1>

      <div className="bg-surface-container-low rounded-xl p-unit-md mb-unit-lg">
        <p className="font-label-md text-label-md text-on-surface">Order {order.orderNumber}</p>
        <p className="font-body-md text-sm text-on-surface-variant">
          Delivered: {order.deliveredAt ? formatDate(order.deliveredAt) : 'Unknown'}
          {daysSinceDelivery !== null && ` (${daysSinceDelivery} day${daysSinceDelivery !== 1 ? 's' : ''} ago)`}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg flex flex-col gap-unit-md">
        <div>
          <h3 className="font-label-md text-label-md text-on-surface mb-unit-sm">Items to Return</h3>
          <div className="flex flex-col gap-2">
            {order.items.map((item, idx) => (
              <label key={idx} className="flex items-center gap-3 border border-outline-variant rounded-lg p-3 cursor-pointer">
                <input type="checkbox" defaultChecked className="accent-primary" onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedItems((prev) => [...prev, { product: item.product, name: item.name, quantity: item.quantity }]);
                  } else {
                    setSelectedItems((prev) => prev.filter((i) => i.product !== item.product));
                  }
                }} />
                <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                <div className="flex-1">
                  <p className="font-body-md text-sm text-on-surface">{item.name}</p>
                  <p className="font-body-md text-xs text-on-surface-variant opacity-70">Qty: {item.quantity} · {formatCurrency(item.price * item.quantity)}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label-sm text-label-sm text-on-surface-variant">Reason for Return *</span>
          <textarea required rows={4} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Please describe the reason for your return (e.g. wrong size, damaged in transit, not as described, changed mind...)" className="input-field resize-none" />
        </label>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-unit-sm">
          <p className="font-body-md text-sm text-yellow-800">
            <strong>Return Policy:</strong> Returns accepted within 7 days of delivery. Items must be unworn and in original packaging. Refunds are processed within 5–7 business days of approval.
          </p>
        </div>

        <button type="submit" disabled={submitting || selectedItems.length === 0}
          className="shiny-gold-gradient text-white py-3 rounded-full font-label-md text-label-md shadow-md hover:shadow-lg transition-shadow disabled:opacity-60">
          {submitting ? 'Submitting...' : 'Submit Return Request'}
        </button>
      </form>
    </div>
  );
}
