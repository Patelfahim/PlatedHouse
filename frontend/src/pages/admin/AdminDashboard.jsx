import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import Spinner from "../../components/common/Spinner";
import StatCard from "../../components/admin/StatCard";
import RevenueChart from "../../components/admin/RevenueChart";
import { formatCurrency, formatDate, statusColors } from "../../utils/format";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/dashboard")
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner fullScreen />;
  if (!data) return null;

  const { stats, monthlyRevenue, topProducts, recentOrders } = data;

  return (
    <div>
      <h1 className="font-display-lg-mobile text-3xl md:text-4xl text-on-surface mb-1">
        Luminous Dashboard
      </h1>
      <p className="font-body-md text-body-md text-on-surface-variant mb-unit-lg">
        Real-time performance overview
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-unit-md mb-unit-lg">
        <StatCard
          icon="payments"
          label="Total Sales"
          value={formatCurrency(stats.totalSales)}
          change={stats.orderGrowth}
        />
        <StatCard
          icon="shopping_bag"
          label="New Orders (30d)"
          value={stats.newOrders30d}
          change={stats.orderGrowth}
        />
        <StatCard
          icon="sell"
          label="Avg. Order Value"
          value={formatCurrency(stats.avgOrderValue)}
        />
        <StatCard
          icon="inventory_2"
          label="Low Stock Items"
          value={stats.lowStockCount}
          changeLabel="need restocking"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-unit-md mb-unit-lg">
        <div className="lg:col-span-2">
          <RevenueChart data={monthlyRevenue} />
        </div>
        <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
          <h3 className="font-headline-md text-headline-md text-on-surface mb-unit-md">
            Top Products
          </h3>
          <div className="flex flex-col gap-unit-sm">
            {topProducts.map((p, i) => (
              <div key={p._id} className="flex items-center gap-3">
                <span className="font-label-md text-label-md text-primary-container w-5">
                  {i + 1}
                </span>
                <img
                  src={p.images?.[0]}
                  alt={p.name}
                  className="w-10 h-10 rounded-lg object-cover"
                />
                <div className="flex-1 overflow-hidden">
                  <p className="font-body-md text-sm text-on-surface truncate">
                    {p.name}
                  </p>
                  <p className="font-body-md text-xs text-on-surface-variant opacity-70">
                    {p.sold} sold
                  </p>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface">
                  {formatCurrency(p.price)}
                </span>
              </div>
            ))}
            {topProducts.length === 0 && (
              <p className="font-body-md text-sm text-on-surface-variant opacity-70">
                No sales data yet.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
        <div className="flex items-center justify-between mb-unit-md">
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Recent Orders
          </h3>
          <Link
            to="/admin/orders"
            className="font-label-sm text-label-sm text-primary hover:underline"
          >
            View All
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-outline-variant/30">
                <th className="py-2 font-label-sm text-label-sm text-on-surface-variant">
                  Order
                </th>
                <th className="py-2 font-label-sm text-label-sm text-on-surface-variant">
                  Customer
                </th>
                <th className="py-2 font-label-sm text-label-sm text-on-surface-variant">
                  Date
                </th>
                <th className="py-2 font-label-sm text-label-sm text-on-surface-variant">
                  Status
                </th>
                <th className="py-2 font-label-sm text-label-sm text-on-surface-variant text-right">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr
                  key={order._id}
                  className="border-b border-outline-variant/20 hover:bg-surface-container-low/50"
                >
                  <td className="py-3 min-w-0">
                    <Link
                      to={`/admin/orders/${order._id}`}
                      className="font-label-sm text-label-sm text-primary hover:underline truncate block"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3 font-body-md text-sm text-on-surface-variant min-w-0">
                    <span className="truncate block">{order.user?.name}</span>
                  </td>
                  <td className="py-3 font-body-md text-sm text-on-surface-variant">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="py-3">
                    <span
                      className={`font-label-sm text-[11px] px-2.5 py-1 rounded-full ${statusColors[order.status]}`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 font-label-sm text-label-sm text-on-surface text-right">
                    {formatCurrency(order.totalPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {recentOrders.length === 0 && (
            <p className="font-body-md text-sm text-on-surface-variant opacity-70 py-unit-md text-center">
              No orders placed yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
