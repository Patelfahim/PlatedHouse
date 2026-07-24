import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Spinner from '../../components/common/Spinner';
import { formatCurrency } from '../../utils/format';

function StatBox({ label, value, sub, icon, color = 'text-primary' }) {
  return (
    <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-md relative overflow-hidden">
      <span className={`material-symbols-outlined text-5xl absolute -top-1 -right-1 opacity-10 ${color}`}>{icon}</span>
      <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70 mb-1">{label}</p>
      <p className={`font-headline-lg text-2xl md:text-3xl font-bold ${color}`}>{value}</p>
      {sub && <p className="font-label-sm text-xs text-on-surface-variant opacity-60 mt-1">{sub}</p>}
    </div>
  );
}

function BarChart({ data = [], valueKey, labelKey, formatValue = (v) => v, title }) {
  const max = Math.max(...data.map((d) => d[valueKey] || 0), 1);
  return (
    <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
      {title && <h3 className="font-headline-md text-headline-md text-on-surface mb-unit-md">{title}</h3>}
      <div className="flex items-end justify-between gap-2" style={{ height: '160px' }}>
        {data.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center justify-end h-full group">
            <span className="font-label-sm text-[9px] text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity mb-1 whitespace-nowrap">
              {formatValue(d[valueKey])}
            </span>
            <div
              className="w-full max-w-[40px] rounded-t-md shiny-gold-gradient transition-all duration-500"
              style={{ height: `${Math.max(((d[valueKey] || 0) / max) * 100, 3)}%` }}
            />
            <span className="font-label-sm text-[9px] text-on-surface-variant mt-1.5 truncate max-w-[36px]">{d[labelKey]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DonutChart({ data = [], title }) {
  const total = data.reduce((s, d) => s + d.count, 0) || 1;
  const COLORS = ['#d4af37', '#735c00', '#ffe088', '#4d4635', '#b89b2e'];
  let offset = 0;
  const segments = data.map((d, i) => {
    const pct = (d.count / total) * 100;
    const seg = { ...d, pct, offset, color: COLORS[i % COLORS.length] };
    offset += pct;
    return seg;
  });

  return (
    <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
      {title && <h3 className="font-headline-md text-headline-md text-on-surface mb-unit-md">{title}</h3>}
      <div className="flex items-center gap-unit-lg">
        <svg width="120" height="120" viewBox="0 0 42 42" className="flex-shrink-0">
          <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#f6f3f2" strokeWidth="8" />
          {segments.map((seg, i) => (
            <circle key={i} cx="21" cy="21" r="15.915" fill="transparent"
              stroke={seg.color} strokeWidth="8"
              strokeDasharray={`${seg.pct} ${100 - seg.pct}`}
              strokeDashoffset={25 - seg.offset}
              style={{ transition: 'stroke-dasharray 0.5s ease' }} />
          ))}
        </svg>
        <div className="flex flex-col gap-1.5">
          {segments.map((seg, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: seg.color }} />
              <span className="font-body-md text-sm text-on-surface-variant">{seg._id}: <strong className="text-on-surface">{seg.count}</strong> <span className="opacity-60">({seg.pct.toFixed(0)}%)</span></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('30');

  useEffect(() => {
    setLoading(true);
    api.get('/admin/analytics', { params: { range } })
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false));
  }, [range]);

  if (loading) return <Spinner fullScreen />;
  if (!data) return null;

  const { revenue, ordersByStatus, paymentMethods, topCategories, dailyRevenue, customerRetention, geoBreakdown, funnel, lowStockProducts } = data;

  const retentionMap = {};
  (customerRetention || []).forEach((r) => { retentionMap[r._id] = r.customers; });

  const statusChartData = (ordersByStatus || []).map((s) => ({ _id: s._id, count: s.count }));
  const paymentChartData = (paymentMethods || []).map((p) => ({ _id: p._id || 'Unknown', count: p.count }));

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-unit-sm mb-unit-lg">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">Advanced Analytics</h1>
          <p className="font-body-md text-sm text-on-surface-variant">Data for the last {range} days</p>
        </div>
        <div className="flex gap-2">
          {['7', '30', '90', '365'].map((d) => (
            <button key={d} onClick={() => setRange(d)}
              className={`px-4 py-2 rounded-full font-label-sm text-label-sm border transition-colors ${range === d ? 'shiny-gold-gradient text-white border-transparent' : 'border-outline-variant text-on-surface-variant hover:border-primary'}`}>
              {d}d
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-unit-md mb-unit-lg">
        <StatBox label="Revenue" value={formatCurrency(revenue.total)} sub={`${revenue.growth >= 0 ? '+' : ''}${revenue.growth}% vs prev period`} icon="payments" />
        <StatBox label="Orders" value={revenue.count} sub={`${revenue.orderGrowth >= 0 ? '+' : ''}${revenue.orderGrowth}% vs prev period`} icon="shopping_bag" />
        <StatBox label="Avg Order Value" value={formatCurrency(revenue.avgOrder)} icon="sell" />
        <StatBox label="Checkout Rate" value={`${funnel.checkoutRate}%`} sub={`${funnel.ordersPaid} paid of ${funnel.ordersPlaced} placed`} icon="shopping_cart_checkout" />
      </div>

      {/* Conversion Funnel */}
      <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg mb-unit-lg">
        <h3 className="font-headline-md text-headline-md text-on-surface mb-unit-md">Conversion Funnel</h3>
        <div className="flex flex-col gap-unit-sm">
          {[
            { label: 'New Users Registered', value: funnel.newUsers, color: 'bg-blue-400' },
            { label: 'Orders Placed', value: funnel.ordersPlaced, color: 'bg-primary-container' },
            { label: 'Orders Paid', value: funnel.ordersPaid, color: 'shiny-gold-gradient' },
          ].map((step, i) => {
            const pct = funnel.newUsers > 0 ? Math.max((step.value / funnel.newUsers) * 100, 2) : 0;
            return (
              <div key={i} className="flex items-center gap-unit-md">
                <span className="font-body-md text-sm text-on-surface-variant w-44 flex-shrink-0">{step.label}</span>
                <div className="flex-1 bg-surface-container-low rounded-full h-7 overflow-hidden">
                  <div className={`h-full rounded-full ${step.color} flex items-center justify-end pr-3 transition-all duration-700`} style={{ width: `${pct}%` }}>
                    <span className="font-label-sm text-xs text-white font-bold">{step.value}</span>
                  </div>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant w-12 text-right flex-shrink-0">{pct.toFixed(0)}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-unit-md mb-unit-lg">
        <BarChart data={dailyRevenue.slice(-14)} valueKey="revenue" labelKey="_id" formatValue={formatCurrency} title="Daily Revenue (last 14 days)" />
        <BarChart data={topCategories} valueKey="revenue" labelKey="_id" formatValue={formatCurrency} title="Revenue by Category" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-unit-md mb-unit-lg">
        <DonutChart data={statusChartData} title="Orders by Status" />
        <DonutChart data={paymentChartData} title="Payment Methods" />
        <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
          <h3 className="font-headline-md text-headline-md text-on-surface mb-unit-md">Customer Retention</h3>
          <div className="flex flex-col gap-unit-md">
            <div className="text-center py-unit-md">
              <p className="font-display-lg-mobile text-4xl text-primary font-bold">{retentionMap['returning'] || 0}</p>
              <p className="font-body-md text-sm text-on-surface-variant mt-1">Returning Customers</p>
            </div>
            <div className="text-center py-unit-md border-t border-outline-variant/30">
              <p className="font-display-lg-mobile text-4xl text-on-surface font-bold">{retentionMap['new'] || 0}</p>
              <p className="font-body-md text-sm text-on-surface-variant mt-1">New Customers</p>
            </div>
          </div>
        </div>
      </div>

      {/* Geographic Breakdown */}
      {geoBreakdown?.length > 0 && (
        <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg mb-unit-lg">
          <h3 className="font-headline-md text-headline-md text-on-surface mb-unit-md">Orders by City</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-outline-variant/30">
                  <th className="py-2 font-label-sm text-label-sm text-on-surface-variant">City</th>
                  <th className="py-2 font-label-sm text-label-sm text-on-surface-variant">State</th>
                  <th className="py-2 font-label-sm text-label-sm text-on-surface-variant">Orders</th>
                  <th className="py-2 font-label-sm text-label-sm text-on-surface-variant text-right">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {geoBreakdown.map((g, i) => (
                  <tr key={i} className="border-b border-outline-variant/20">
                    <td className="py-2 font-body-md text-sm text-on-surface">{g.city || '—'}</td>
                    <td className="py-2 font-body-md text-sm text-on-surface-variant">{g.state || '—'}</td>
                    <td className="py-2 font-body-md text-sm text-on-surface-variant">{g.orders}</td>
                    <td className="py-2 font-label-sm text-label-sm text-on-surface text-right">{formatCurrency(g.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Low Stock Alert */}
      {lowStockProducts?.length > 0 && (
        <div className="bg-white border border-error/20 rounded-xl p-unit-lg">
          <div className="flex items-center gap-2 mb-unit-md">
            <span className="material-symbols-outlined text-error">warning</span>
            <h3 className="font-headline-md text-headline-md text-on-surface">Low Stock Alert</h3>
          </div>
          <div className="flex flex-col gap-unit-sm">
            {lowStockProducts.map((p) => (
              <div key={p._id} className="flex items-center gap-3">
                <img src={p.images?.[0]} alt={p.name} className="w-10 h-10 rounded-lg object-cover" />
                <span className="flex-1 font-body-md text-sm text-on-surface">{p.name}</span>
                <span className={`font-label-md text-label-md ${p.stock <= 3 ? 'text-error' : 'text-yellow-600'}`}>
                  {p.stock} left
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
