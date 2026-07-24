import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../api/axios";
import Spinner from "../../components/common/Spinner";
import { useToast } from "../../context/ToastContext";
import {
  formatCurrency,
  formatDateTime,
  statusColors,
} from "../../utils/format";

const STATUS_STEPS = ["Pending", "Processing", "Shipped", "Delivered"];

export default function OrderDetail() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [returnData, setReturnData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const fetchOrder = () => {
    setLoading(true);
    api
      .get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .finally(() => setLoading(false));
  };

  const fetchReturn = () => {
    api
      .get(`/returns/order/${id}`)
      .then(({ data }) => setReturnData(data.return))
      .catch(() => {});
  };

  useEffect(() => {
    fetchOrder();
    fetchReturn();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm("Cancel this order? This cannot be undone.")) return;
    setCancelling(true);
    try {
      await api.put(`/orders/${id}/cancel`, {
        reason: "Cancelled by customer",
      });
      showToast("Order cancelled.", "success");
      fetchOrder();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <Spinner fullScreen />;
  if (!order)
    return (
      <p className="font-body-md text-body-md text-on-surface-variant p-unit-lg">
        Order not found.
      </p>
    );

  const canCancel = ["Pending", "Processing"].includes(order.status);
  const canReturn =
    order.status === "Delivered" &&
    order.deliveredAt &&
    Date.now() - new Date(order.deliveredAt).getTime() <
      7 * 24 * 60 * 60 * 1000;
  const isCancelledOrReturned = [
    "Cancelled",
    "Return Requested",
    "Returned",
  ].includes(order.status);
  const currentStepIndex = STATUS_STEPS.indexOf(order.status);
  const hasTracking = order.tracking?.number;

  return (
    <div className="flex flex-col gap-unit-lg">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <Link
            to="/account/orders"
            className="font-label-sm text-label-sm text-primary hover:underline mb-1 inline-block"
          >
            ← Back to Orders
          </Link>
          <h2 className="font-headline-md text-headline-md text-on-surface">
            {order.orderNumber}
          </h2>
          <p className="font-body-md text-sm text-on-surface-variant">
            {formatDateTime(order.createdAt)}
          </p>
        </div>
        <span
          className={`font-label-sm text-label-sm px-3 py-1 rounded-full ${statusColors[order.status] || "bg-gray-100 text-gray-600"}`}
        >
          {order.status}
        </span>
      </div>

      {/* Status timeline */}
      {!isCancelledOrReturned && (
        <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
          <div className="flex items-center">
            {STATUS_STEPS.map((step, idx) => (
              <div key={step} className="flex-1 flex items-center">
                <div className="flex flex-col items-center flex-shrink-0">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${idx <= currentStepIndex ? "shiny-gold-gradient text-white" : "bg-surface-container-low text-on-surface-variant"}`}
                  >
                    {idx < currentStepIndex ? "✓" : idx + 1}
                  </div>
                  <span className="font-label-sm text-[10px] text-on-surface-variant mt-1 text-center hidden sm:block">
                    {step}
                  </span>
                </div>
                {idx < STATUS_STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 ${idx < currentStepIndex ? "bg-primary" : "bg-outline-variant"}`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tracking info - Feature 1 */}
      {hasTracking && (
        <div className="bg-white border border-primary/20 rounded-xl p-unit-lg">
          <div className="flex items-center gap-2 mb-unit-md">
            <span className="material-symbols-outlined text-primary text-2xl">
              local_shipping
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface">
              Shipment Tracking
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-sm mb-unit-md">
            <div className="bg-surface-container-low rounded-lg p-unit-sm">
              <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70 mb-1">
                Courier
              </p>
              <p className="font-label-md text-label-md text-on-surface">
                {order.tracking.courier}
              </p>
            </div>
            <div className="bg-surface-container-low rounded-lg p-unit-sm">
              <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70 mb-1">
                Tracking Number
              </p>
              <p className="font-label-md text-label-md text-primary font-bold tracking-widest">
                {order.tracking.number}
              </p>
            </div>
          </div>
          {order.tracking.url && (
            <a
              href={order.tracking.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 shiny-gold-gradient text-white px-6 py-2.5 rounded-full font-label-md text-label-md shadow-md hover:shadow-lg transition-shadow"
            >
              <span className="material-symbols-outlined text-base">
                open_in_new
              </span>
              Track My Package
            </a>
          )}
          {order.tracking.updatedAt && (
            <p className="font-label-sm text-label-sm text-on-surface-variant opacity-60 mt-unit-sm">
              Last updated: {formatDateTime(order.tracking.updatedAt)}
            </p>
          )}
        </div>
      )}

      {/* Return Status Card - visible when a return has been requested */}
      {returnData && (
        <div
          className={`rounded-xl p-unit-lg border ${
            returnData.status === "Returned"
              ? "bg-indigo-50 border-indigo-200"
              : returnData.status === "Approved"
                ? "bg-green-50 border-green-200"
                : returnData.status === "Refunded"
                  ? "bg-blue-50 border-blue-200"
                  : returnData.status === "Rejected"
                    ? "bg-red-50 border-red-200"
                    : "bg-orange-50 border-orange-200"
          }`}
        >
          <div className="flex items-center gap-2 mb-unit-md">
            <span className="material-symbols-outlined text-xl text-primary">
              assignment_return
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface">
              Return Request
            </h3>
            <span
              className={`ml-auto font-label-sm text-[11px] px-2.5 py-1 rounded-full ${statusColors[returnData.status === "Returned" ? "Returned" : returnData.status] || "bg-gray-100 text-gray-600"}`}
            >
              {returnData.status}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-sm mb-unit-sm">
            <div className="bg-white/60 rounded-lg p-unit-sm">
              <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70 mb-1">
                Reason
              </p>
              <p className="font-body-md text-sm text-on-surface">
                {returnData.reason}
              </p>
            </div>
            <div className="bg-white/60 rounded-lg p-unit-sm">
              <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70 mb-1">
                Items
              </p>
              {returnData.items?.map((item, i) => (
                <p key={i} className="font-body-md text-sm text-on-surface">
                  {item.name} × {item.quantity}
                </p>
              ))}
            </div>
          </div>

          {returnData.adminNote && (
            <div className="bg-white/60 rounded-lg p-unit-sm mb-unit-sm">
              <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70 mb-1">
                Admin Note
              </p>
              <p className="font-body-md text-sm text-on-surface">
                {returnData.adminNote}
              </p>
            </div>
          )}

          {returnData.refundAmount > 0 && (
            <div className="bg-white/60 rounded-lg p-unit-sm mb-unit-sm">
              <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70 mb-1">
                Refund Amount
              </p>
              <p className="font-body-md text-sm text-on-surface font-semibold">
                {formatCurrency(returnData.refundAmount)}
              </p>
            </div>
          )}

          <div className="flex items-center gap-2 mt-unit-sm text-xs text-on-surface-variant opacity-70">
            <span>Requested: {formatDateTime(returnData.createdAt)}</span>
            {returnData.resolvedAt && (
              <>
                <span>·</span>
                <span>Resolved: {formatDateTime(returnData.resolvedAt)}</span>
              </>
            )}
            {returnData.restocked && (
              <>
                <span>·</span>
                <span className="text-green-700 flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">
                    check_circle
                  </span>
                  Items returned to store
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Items */}
      <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
        <h3 className="font-label-md text-label-md text-on-surface mb-unit-md">
          Items
        </h3>
        <div className="flex flex-col gap-unit-sm">
          {order.items.map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <img
                src={item.image}
                alt={item.name}
                className="w-14 h-14 rounded-lg object-cover"
              />
              <div className="flex-1">
                <p className="font-body-md text-sm text-on-surface">
                  {item.name}
                </p>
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
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatCurrency(order.itemsPrice)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-green-700">
              <span>Discount</span>
              <span>-{formatCurrency(order.discount)}</span>
            </div>
          )}
          {order.loyaltyPointsRedeemed > 0 && (
            <div className="flex justify-between text-primary">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-sm">stars</span>
                Points Redeemed ({order.loyaltyPointsRedeemed} pts)
              </span>
              <span>-{formatCurrency(order.loyaltyPointsRedeemed * 0.05)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>
              {order.shippingPrice === 0
                ? "Free"
                : formatCurrency(order.shippingPrice)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Tax</span>
            <span>{formatCurrency(order.taxPrice)}</span>
          </div>
          <div className="flex justify-between font-label-md text-label-md text-on-surface border-t border-outline-variant/30 pt-2 mt-1">
            <span>Total</span>
            <span>{formatCurrency(order.totalPrice)}</span>
          </div>
        </div>
        {order.loyaltyPointsEarned > 0 && (
          <div className="mt-unit-sm flex items-center gap-1.5 text-primary">
            <span className="material-symbols-outlined text-sm">stars</span>
            <span className="font-label-sm text-label-sm">
              You earned {order.loyaltyPointsEarned} loyalty points on this
              order
            </span>
          </div>
        )}
      </div>

      {/* Address + Payment */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter">
        <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
          <h3 className="font-label-md text-label-md text-on-surface mb-2">
            Shipping Address
          </h3>
          <p className="font-body-md text-sm text-on-surface-variant">
            {order.shippingAddress.fullName}
            <br />
            {order.shippingAddress.line1}
            {order.shippingAddress.line2 && `, ${order.shippingAddress.line2}`}
            <br />
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.postalCode}
            <br />
            {order.shippingAddress.country}
            <br />
            {order.shippingAddress.phone}
          </p>
        </div>
        <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
          <h3 className="font-label-md text-label-md text-on-surface mb-2">
            Payment
          </h3>
          <p className="font-body-md text-sm text-on-surface-variant">
            Method:{" "}
            {order.paymentMethod === "COD"
              ? "Cash on Delivery"
              : "Online (Razorpay)"}
            <br />
            Status:{" "}
            {order.isPaid
              ? `Paid on ${formatDateTime(order.paidAt)}`
              : "Pending"}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-unit-sm">
        {canCancel && (
          <button
            onClick={handleCancel}
            disabled={cancelling}
            className="border border-error text-error px-6 py-2.5 rounded-full font-label-md text-label-md hover:bg-error/5 disabled:opacity-60"
          >
            {cancelling ? "Cancelling..." : "Cancel Order"}
          </button>
        )}
        {canReturn && (
          <Link
            to={`/account/orders/${id}/return`}
            className="border border-primary text-primary px-6 py-2.5 rounded-full font-label-md text-label-md hover:bg-primary/5 flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-base">
              assignment_return
            </span>
            Request Return
          </Link>
        )}
      </div>
    </div>
  );
}
