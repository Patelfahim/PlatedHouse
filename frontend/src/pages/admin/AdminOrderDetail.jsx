import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/axios';
import Spinner from '../../components/common/Spinner';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDateTime, statusColors } from '../../utils/format';

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrderDetail() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [note, setNote] = useState('');
  const [trackingForm, setTrackingForm] = useState({ courier: '', number: '', url: '' });
  const [couriers, setCouriers] = useState([]);
  const [savingTracking, setSavingTracking] = useState(false);
  const [showTracking, setShowTracking] = useState(false);

  const fetchOrder = () => {
    setLoading(true);
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data.order)).finally(() => setLoading(false));
  };

  useEffect(fetchOrder, [id]);
  useEffect(() => {
    api.get('/orders/couriers').then(({ data }) => setCouriers(data.couriers)).catch(() => {});
  }, []);

  const handleTracking = async (e) => {
    e.preventDefault();
    if (!trackingForm.courier || !trackingForm.number) return;
    setSavingTracking(true);
    try {
      await api.put(`/orders/${id}/tracking`, trackingForm);
      showToast('Tracking info saved and customer notified by email.', 'success');
      setShowTracking(false);
      fetchOrder();
    } catch (err) { showToast(err.message, 'error'); }
    finally { setSavingTracking(false); }
  };

  const handleStatusChange = async (status) => {
    setUpdating(true);
    try {
      await api.put(`/orders/${id}/status`, { status, note });
      showToast(`Order marked as ${status}.`, 'success');
      setNote('');
      fetchOrder();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <Spinner fullScreen />;
  if (!order) return <p>Order not found.</p>;

  return (
    <div className="max-w-4xl">
      <Link to="/admin/orders" className="font-label-sm text-label-sm text-primary hover:underline mb-2 inline-block">
        ← Back to Orders
      </Link>

      <div className="flex items-center justify-between flex-wrap gap-2 mb-unit-lg">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">{order.orderNumber}</h1>
          <p className="font-body-md text-sm text-on-surface-variant">{formatDateTime(order.createdAt)}</p>
        </div>
        <span className={`font-label-sm text-label-sm px-3 py-1.5 rounded-full ${statusColors[order.status]}`}>
          {order.status}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-unit-md">
        <div className="lg:col-span-2 flex flex-col gap-unit-md">
          <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
            <h3 className="font-label-md text-label-md text-on-surface mb-unit-md">Items</h3>
            <div className="flex flex-col gap-unit-sm">
              {order.items.map((item) => (
                <div key={item.product} className="flex items-center gap-3">
                  <img src={item.image} alt={item.name} className="w-14 h-14 rounded-lg object-cover" />
                  <div className="flex-1">
                    <p className="font-body-md text-sm text-on-surface">{item.name}</p>
                    <p className="font-body-md text-xs text-on-surface-variant opacity-70">
                      Qty {item.quantity} {item.size && `· Size ${item.size}`}
                    </p>
                  </div>
                  <span className="font-label-sm text-label-sm text-on-surface">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-1 font-body-md text-sm text-on-surface-variant border-t border-outline-variant/30 pt-unit-md mt-unit-md">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.itemsPrice)}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-green-700"><span>Discount ({order.couponCode})</span><span>-{formatCurrency(order.discount)}</span></div>}
              <div className="flex justify-between"><span>Shipping</span><span>{formatCurrency(order.shippingPrice)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>{formatCurrency(order.taxPrice)}</span></div>
              <div className="flex justify-between font-label-md text-label-md text-on-surface border-t border-outline-variant/30 pt-2 mt-1">
                <span>Total</span><span>{formatCurrency(order.totalPrice)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
            <h3 className="font-label-md text-label-md text-on-surface mb-unit-md">Status History</h3>
            <div className="flex flex-col gap-unit-sm">
              {order.statusHistory?.slice().reverse().map((h, i) => (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <span className="material-symbols-outlined text-primary text-base mt-0.5">fiber_manual_record</span>
                  <div>
                    <p className="font-body-md text-on-surface">{h.status} {h.note && `- ${h.note}`}</p>
                    <p className="font-body-md text-xs text-on-surface-variant opacity-60">{formatDateTime(h.date)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-unit-md">
          <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
            <h3 className="font-label-md text-label-md text-on-surface mb-2">Customer</h3>
            <p className="font-body-md text-sm text-on-surface-variant">
              {order.user?.name}<br />{order.user?.email}<br />{order.user?.phone}
            </p>
          </div>

          <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
            <h3 className="font-label-md text-label-md text-on-surface mb-2">Shipping Address</h3>
            <p className="font-body-md text-sm text-on-surface-variant">
              {order.shippingAddress.fullName}<br />
              {order.shippingAddress.line1}{order.shippingAddress.line2 && `, ${order.shippingAddress.line2}`}<br />
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}<br />
              {order.shippingAddress.country}<br />
              {order.shippingAddress.phone}
            </p>
          </div>

          <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
            <h3 className="font-label-md text-label-md text-on-surface mb-unit-sm">Update Status</h3>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note (e.g. tracking number)"
              rows={2}
              className="input-field resize-none mb-unit-sm"
            />
            <div className="flex flex-col gap-1.5">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  disabled={updating || order.status === s}
                  onClick={() => handleStatusChange(s)}
                  className={`text-left px-3 py-2 rounded-lg font-label-sm text-label-sm transition-colors disabled:opacity-40 ${
                    order.status === s ? 'shiny-gold-gradient text-white' : 'border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary'
                  }`}
                >
                  Mark as {s}
                </button>
              ))}
            </div>
          </div>
          <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
              <div className="flex items-center justify-between mb-unit-sm">
                <h3 className="font-label-md text-label-md text-on-surface">Shipment Tracking</h3>
                <button onClick={() => setShowTracking((s) => !s)} className="font-label-sm text-label-sm text-primary hover:underline">
                  {showTracking ? 'Cancel' : order?.tracking?.number ? 'Update' : '+ Add'}
                </button>
              </div>
              {order?.tracking?.number && !showTracking && (
                <div className="text-sm text-on-surface-variant">
                  <p><strong className="text-on-surface">{order.tracking.courier}</strong></p>
                  <p className="font-mono text-primary font-bold">{order.tracking.number}</p>
                  {order.tracking.url && <a href={order.tracking.url} target="_blank" rel="noreferrer" className="text-primary hover:underline text-xs">Track →</a>}
                </div>
              )}
              {showTracking && (
                <form onSubmit={handleTracking} className="flex flex-col gap-unit-sm mt-unit-sm">
                  <select value={trackingForm.courier} onChange={(e) => setTrackingForm((f) => ({ ...f, courier: e.target.value }))} className="input-field text-sm" required>
                    <option value="">Select Courier</option>
                    {couriers.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input required placeholder="Tracking Number" value={trackingForm.number} onChange={(e) => setTrackingForm((f) => ({ ...f, number: e.target.value }))} className="input-field text-sm" />
                  <input placeholder="Tracking URL (optional – auto-built)" value={trackingForm.url} onChange={(e) => setTrackingForm((f) => ({ ...f, url: e.target.value }))} className="input-field text-sm" />
                  <button type="submit" disabled={savingTracking} className="shiny-gold-gradient text-white py-2 rounded-full font-label-sm text-label-sm disabled:opacity-60">
                    {savingTracking ? 'Saving...' : 'Save & Notify Customer'}
                  </button>
                </form>
              )}
            </div>
        </div>
      </div>
    </div>
  );
}
