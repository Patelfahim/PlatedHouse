import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { formatCurrency } from '../../utils/format';

export default function SearchAutocomplete({ onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleInput = (val) => {
    setQuery(val);
    clearTimeout(debounceRef.current);
    if (val.trim().length < 2) { setResults([]); return; }
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/products/autocomplete', { params: { q: val.trim() } });
        setResults(data.results);
      } finally {
        setLoading(false);
      }
    }, 280);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/shop?keyword=${encodeURIComponent(query.trim())}`);
    onClose?.();
  };

  const showDropdown = focused && query.length >= 2;

  return (
    <div className="relative w-full max-w-xl mx-auto">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl">
            search
          </span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => handleInput(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 200)}
            placeholder="Search necklaces, rings, earrings..."
            className="w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-outline-variant rounded-lg focus:ring-1 focus:ring-primary focus:border-primary outline-none font-body-md text-body-md"
          />
          {loading && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          )}
        </div>
        <button type="submit" className="shiny-gold-gradient text-white px-5 rounded-lg font-label-md text-label-md whitespace-nowrap">
          Search
        </button>
      </form>

      {showDropdown && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-outline-variant/40 rounded-xl shadow-xl z-50 overflow-hidden animate-fadeIn">
          {results.map((r) => (
            <Link
              key={r.id}
              to={r.to}
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-3 hover:bg-surface-container-low transition-colors border-b border-outline-variant/20 last:border-0"
            >
              {r.image ? (
                <img src={r.image} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-primary-container/20 flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-primary text-lg">
                    {r.type === 'category' ? 'category' : 'diamond'}
                  </span>
                </div>
              )}
              <div className="flex-1 overflow-hidden">
                <p className="font-body-md text-sm text-on-surface truncate">{r.label}</p>
                <p className="font-label-sm text-[10px] text-on-surface-variant opacity-60">{r.sub}</p>
              </div>
              {r.price !== undefined && (
                <span className="font-label-sm text-label-sm text-primary flex-shrink-0">
                  {formatCurrency(r.price)}
                </span>
              )}
            </Link>
          ))}
          <button
            onClick={handleSubmit}
            className="w-full px-4 py-2.5 text-left font-label-sm text-label-sm text-primary hover:bg-surface-container-low"
          >
            See all results for "{query}" →
          </button>
        </div>
      )}
    </div>
  );
}
