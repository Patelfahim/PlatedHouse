import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import Spinner from "../../components/common/Spinner";
import Pagination from "../../components/common/Pagination";
import { EmptyState } from "../../components/common/Bits";
import { formatCurrency, formatDate, statusColors } from "../../utils/format";

const STATUSES = [
  "",
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({ count: 0, page: 1, pages: 1 });
  const [status, setStatus] = useState("");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get("/orders", { params: { status, keyword, page, limit: 15 } })
      .then(({ data }) => {
        setOrders(data.orders);
        setMeta({ count: data.count, page: data.page, pages: data.pages });
      })
      .finally(() => setLoading(false));
  }, [status, keyword, page]);

  return (
    <div>
      <h1 className="font-headline-lg text-headline-lg text-on-surface mb-unit-lg">
        Orders
      </h1>

      <div className="flex flex-wrap gap-unit-sm mb-unit-md">
        <input
          value={keyword}
          onChange={(e) => {
            setPage(1);
            setKeyword(e.target.value);
          }}
          placeholder="Search by order number..."
          className="input-field max-w-xs"
        />
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="input-field max-w-[180px]"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s || "All Statuses"}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Spinner fullScreen />
      ) : orders.length === 0 ? (
        <EmptyState
          icon="receipt_long"
          title="No orders found"
          description="Orders will appear here once customers start shopping."
        />
      ) : (
        <div className="bg-white border border-outline-variant/40 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low">
                <tr>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Order
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Customer
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Date
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Payment
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant">
                    Status
                  </th>
                  <th className="py-3 px-4 font-label-sm text-label-sm text-on-surface-variant text-right">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-b border-outline-variant/20 hover:bg-surface-container-low/40"
                  >
                    <td className="py-3 px-4 min-w-0">
                      <Link
                        to={`/admin/orders/${order._id}`}
                        className="font-label-sm text-label-sm text-primary hover:underline truncate block"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface-variant min-w-0">
                      <div className="flex flex-col leading-tight">
                        <span className="truncate">{order.user?.name}</span>
                        <span className="opacity-60 text-xs truncate">
                          {order.user?.email}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface-variant">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="py-3 px-4 font-body-md text-sm text-on-surface-variant">
                      {order.paymentMethod}{" "}
                      {order.isPaid && (
                        <span className="text-green-600">✓</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-label-sm text-[11px] px-2.5 py-1 rounded-full ${statusColors[order.status]}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-label-sm text-label-sm text-on-surface text-right">
                      {formatCurrency(order.totalPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination page={meta.page} pages={meta.pages} onPageChange={setPage} />
    </div>
  );
}
