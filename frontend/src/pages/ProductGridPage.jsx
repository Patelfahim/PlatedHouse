import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import ProductCard from '../components/product/ProductCard';
import FilterBar from '../components/product/FilterBar';
import Pagination from '../components/common/Pagination';
import Spinner from '../components/common/Spinner';
import { EmptyState } from '../components/common/Bits';
import { buildApiParams } from '../utils/format';

/**
 * Shared product-grid renderer.
 * @param {object} props
 * @param {string} [props.categoryFilter] - mongo category id to lock the grid to (category PLP)
 * @param {string} props.title
 * @param {string} props.subtitle
 * @param {import('react').ReactNode} [props.breadcrumbs]
 */
export default function ProductGridPage({ categoryFilter, title, subtitle, breadcrumbs }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => Object.fromEntries(searchParams.entries()));
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ count: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setFilters(Object.fromEntries(searchParams.entries()));
  }, [searchParams]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const params = buildApiParams(filters);
        if (categoryFilter) params.category = categoryFilter;
        const { data } = await api.get('/products', { params });
        setProducts(data.products);
        setMeta({ count: data.count, page: data.page, pages: data.pages });
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(filters), categoryFilter]);

  const handleFilterChange = (newFilters) => {
    const { page, ...rest } = newFilters;
    setSearchParams(buildApiParams(rest));
  };

  const handlePageChange = (page) => {
    setSearchParams(buildApiParams({ ...filters, page }));
  };

  return (
    <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl">
      {breadcrumbs && <div className="mb-unit-md">{breadcrumbs}</div>}

      <div className="text-center max-w-2xl mx-auto mb-unit-lg">
        <h1 className="font-headline-lg text-headline-lg md:text-display-lg-mobile text-on-surface mb-unit-sm">
          {title}
        </h1>
        {subtitle && (
          <p className="font-body-lg text-body-lg text-on-surface-variant italic">{subtitle}</p>
        )}
      </div>

      <FilterBar filters={filters} onChange={handleFilterChange} resultCount={meta.count} />

      {loading ? (
        <Spinner fullScreen />
      ) : products.length === 0 ? (
        <EmptyState
          icon="search_off"
          title="No pieces found"
          description="Try adjusting your filters or explore another collection."
        />
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-gutter">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
          <Pagination page={meta.page} pages={meta.pages} onPageChange={handlePageChange} />
          <p className="text-center font-body-md text-sm text-on-surface-variant opacity-60 mt-unit-md">
            Showing {products.length} of {meta.count} exquisite pieces
          </p>
        </>
      )}
    </div>
  );
}
