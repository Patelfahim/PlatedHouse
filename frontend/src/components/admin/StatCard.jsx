export default function StatCard({ icon, label, value, change, changeLabel = 'vs last month' }) {
  const isPositive = change >= 0;
  return (
    <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-md relative overflow-hidden">
      <span className="material-symbols-outlined text-5xl text-primary-container/20 absolute -top-2 -right-2">
        {icon}
      </span>
      <p className="font-label-sm text-label-sm text-on-surface-variant opacity-70 mb-1">{label}</p>
      <p className="font-headline-lg text-2xl md:text-headline-lg text-primary mb-1">{value}</p>
      {change !== undefined && (
        <p className={`font-label-sm text-label-sm flex items-center gap-1 ${isPositive ? 'text-green-600' : 'text-error'}`}>
          <span className="material-symbols-outlined text-sm">
            {isPositive ? 'trending_up' : 'trending_down'}
          </span>
          {Math.abs(change)}% {changeLabel}
        </p>
      )}
    </div>
  );
}
