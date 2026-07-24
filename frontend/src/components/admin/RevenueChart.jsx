import { formatCurrency } from '../../utils/format';

export default function RevenueChart({ data = [] }) {
  const max = Math.max(...data.map((d) => d.total), 1);

  return (
    <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-lg">
      <h3 className="font-headline-md text-headline-md text-on-surface mb-unit-md">
        Revenue Forecast
      </h3>
      <div className="flex items-end justify-between gap-2 h-48">
        {data.map((d) => (
          <div key={d.month} className="flex-1 flex flex-col items-center justify-end h-full group">
            <span className="font-label-sm text-[10px] text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity mb-1">
              {formatCurrency(d.total)}
            </span>
            <div
              className="w-full max-w-[36px] rounded-t-md shiny-gold-gradient transition-all duration-500"
              style={{ height: `${Math.max((d.total / max) * 100, 4)}%` }}
            />
            <span className="font-label-sm text-label-sm text-on-surface-variant mt-2">{d.month}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
