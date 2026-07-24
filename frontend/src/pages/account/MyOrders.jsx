import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import Spinner from "../../components/common/Spinner";
import { EmptyState } from "../../components/common/Bits";
import { formatCurrency, formatDate, statusColors } from "../../utils/format";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/orders/my-orders")
      .then(({ data }) => setOrders(data.orders))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner fullScreen />;

  if (orders.length === 0) {
    return (
      <EmptyState
        icon="local_shipping"
        title="No orders yet"
        description="Once you place an order, you'll be able to track it here."
        action={
          <Link
            to="/shop"
            className="shiny-gold-gradient text-white px-7 py-3 rounded-full font-label-md text-label-md"
          >
            Start Shopping
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-unit-md">
      {orders.map((order) => (
        <Link
          key={order._id}
          to={`/account/orders/${order._id}`}
          className="bg-white border border-outline-variant/40 rounded-xl p-unit-md flex flex-col sm:flex-row sm:items-center justify-between gap-unit-sm hover:shadow-md transition-shadow"
        >
          <div className="flex gap-unit-md items-center">
            <div className="flex -space-x-3">
              {order.items.slice(0, 3).map((item, i) => (
                <img
                  key={i}
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 rounded-lg object-cover border-2 border-white"
                  style={{ zIndex: 10 - i }}
                />
              ))}
            </div>
            <div>
              <p className="font-label-md text-label-md text-on-surface flex items-center gap-2">
                {order.orderNumber}
                {["Return Requested", "Returned"].includes(order.status) && (
                  <span className="material-symbols-outlined text-base text-primary">
                    assignment_return
                  </span>
                )}
              </p>
              <p className="font-body-md text-xs text-on-surface-variant opacity-70">
                {formatDate(order.createdAt)} · {order.items.length} item(s)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-unit-md">
            <span
              className={`font-label-sm text-label-sm px-3 py-1 rounded-full ${statusColors[order.status]}`}
            >
              {order.status}
            </span>
            <span className="font-label-md text-label-md text-on-surface">
              {formatCurrency(order.totalPrice)}
            </span>
            <span className="material-symbols-outlined text-on-surface-variant">
              chevron_right
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
