import { Link } from 'react-router-dom';

export function RatingStars({ rating = 0, size = 'text-base', showValue = false, count }) {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.5;

  return (
    <span className="inline-flex items-center gap-1">
      <span className={`flex items-center text-primary-container ${size}`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className="material-symbols-outlined" style={{ fontSize: '1em' }}>
            {i < full ? 'star' : i === full && hasHalf ? 'star_half' : 'star_outline'}
          </span>
        ))}
      </span>
      {showValue && (
        <span className="font-label-sm text-label-sm text-on-surface-variant">
          {rating ? rating.toFixed(1) : 'New'} {count !== undefined && `(${count})`}
        </span>
      )}
    </span>
  );
}

export function Breadcrumbs({ items = [] }) {
  return (
    <nav className="flex items-center gap-2 font-label-sm text-label-sm text-on-surface-variant opacity-70 flex-wrap">
      {items.map((item, idx) => (
        <span key={idx} className="flex items-center gap-2">
          {idx > 0 && <span className="material-symbols-outlined text-sm">chevron_right</span>}
          {item.to ? (
            <Link to={item.to} className="hover:text-primary hover:opacity-100 transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="text-on-surface opacity-100">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function EmptyState({ icon = 'inventory_2', title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-unit-xl px-unit-md">
      <span className="material-symbols-outlined text-5xl text-primary-container mb-unit-md">
        {icon}
      </span>
      <h3 className="font-headline-md text-headline-md text-on-surface mb-unit-sm">{title}</h3>
      {description && (
        <p className="font-body-md text-body-md text-on-surface-variant max-w-md mb-unit-md">
          {description}
        </p>
      )}
      {action}
    </div>
  );
}
