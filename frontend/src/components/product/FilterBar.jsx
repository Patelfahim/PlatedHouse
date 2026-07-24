import { useState, useRef, useEffect } from 'react';

const MATERIALS = [
  'Gold Plated',
  'Rose Gold Plated',
  'Silver Plated',
  'Platinum Plated',
  'Kundan',
  'Pearl',
  'Oxidized Silver',
  'Crystal',
];

const PRICE_RANGES = [
  { label: 'Under $50', gte: 0, lte: 50 },
  { label: '$50 - $150', gte: 50, lte: 150 },
  { label: '$150 - $300', gte: 150, lte: 300 },
  { label: '$300+', gte: 300, lte: 99999 },
];

const SORT_OPTIONS = [
  { label: 'Featured', value: '' },
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Best Selling', value: 'best-selling' },
  { label: 'Top Rated', value: 'rating-desc' },
];

export default function FilterBar({ filters, onChange, resultCount }) {
  const [openDropdown, setOpenDropdown] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpenDropdown(null);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const toggleMaterial = (material) => {
    const current = filters.material || '';
    onChange({ ...filters, material: current === material ? '' : material });
  };

  const setPriceRange = (range) => {
    if (filters._priceLabel === range.label) {
      const rest = { ...filters };
      delete rest['price[gte]'];
      delete rest['price[lte]'];
      delete rest._priceLabel;
      onChange(rest);
    } else {
      onChange({
        ...filters,
        'price[gte]': range.gte,
        'price[lte]': range.lte,
        _priceLabel: range.label,
      });
    }
  };

  const clearAll = () => onChange({});

  const activeCount = [filters.material, filters._priceLabel].filter(Boolean).length;

  return (
    <div ref={ref} className="bg-white rounded-xl border border-outline-variant/40 p-unit-md mb-unit-lg">
      <div className="flex flex-wrap items-center gap-unit-sm justify-between">
        <div className="flex flex-wrap items-center gap-unit-sm">
          <FilterDropdown
            label="Material"
            active={!!filters.material}
            isOpen={openDropdown === 'material'}
            onToggle={() => setOpenDropdown(openDropdown === 'material' ? null : 'material')}
          >
            <div className="flex flex-col gap-1 max-h-64 overflow-y-auto">
              {MATERIALS.map((m) => (
                <button
                  key={m}
                  onClick={() => toggleMaterial(m)}
                  className={`text-left px-3 py-2 rounded-lg font-body-md text-sm transition-colors ${
                    filters.material === m
                      ? 'bg-primary-container/30 text-primary font-medium'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </FilterDropdown>

          <FilterDropdown
            label="Price Range"
            active={!!filters._priceLabel}
            isOpen={openDropdown === 'price'}
            onToggle={() => setOpenDropdown(openDropdown === 'price' ? null : 'price')}
          >
            <div className="flex flex-col gap-1">
              {PRICE_RANGES.map((r) => (
                <button
                  key={r.label}
                  onClick={() => setPriceRange(r)}
                  className={`text-left px-3 py-2 rounded-lg font-body-md text-sm transition-colors ${
                    filters._priceLabel === r.label
                      ? 'bg-primary-container/30 text-primary font-medium'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </FilterDropdown>

          {activeCount > 0 && (
            <button
              onClick={clearAll}
              className="font-label-sm text-label-sm text-error hover:underline px-2"
            >
              Clear filters ({activeCount})
            </button>
          )}
        </div>

        <div className="flex items-center gap-unit-sm">
          {resultCount !== undefined && (
            <span className="font-body-md text-sm text-on-surface-variant hidden sm:inline">
              {resultCount} results
            </span>
          )}
          <label className="flex items-center gap-2">
            <span className="font-label-sm text-label-sm text-on-surface-variant">Sort by:</span>
            <select
              value={filters.sort || ''}
              onChange={(e) => onChange({ ...filters, sort: e.target.value })}
              className="bg-surface-container-low border border-outline-variant rounded-lg px-3 py-2 font-body-md text-sm focus:ring-1 focus:ring-primary outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </div>
  );
}

function FilterDropdown({ label, active, isOpen, onToggle, children }) {
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className={`flex items-center gap-1.5 px-4 py-2 rounded-full border font-label-md text-label-md transition-colors ${
          active
            ? 'border-primary text-primary bg-primary-container/10'
            : 'border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary'
        }`}
      >
        {label}
        <span className="material-symbols-outlined text-base">
          {isOpen ? 'expand_less' : 'expand_more'}
        </span>
      </button>
      {isOpen && (
        <div className="absolute left-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-outline-variant/30 p-2 z-30">
          {children}
        </div>
      )}
    </div>
  );
}
