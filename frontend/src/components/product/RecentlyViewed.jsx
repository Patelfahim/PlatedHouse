import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/format';

export default function RecentlyViewed({ items = [], currentId }) {
  const filtered = items.filter((p) => p._id !== currentId).slice(0, 6);
  if (filtered.length === 0) return null;

  return (
    <section className="mt-unit-xl pt-unit-xl border-t border-outline-variant/30">
      <h2 className="font-headline-md text-headline-md text-on-surface mb-unit-md">Recently Viewed</h2>
      <div className="flex gap-unit-md overflow-x-auto scrollbar-none pb-2">
        {filtered.map((product) => (
          <Link
            key={product._id}
            to={`/product/${product.slug}`}
            className="flex-shrink-0 w-36 group"
          >
            <div className="aspect-square rounded-lg overflow-hidden bg-surface-container-low mb-2">
              <img
                src={product.images?.[0]}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <p className="font-body-md text-sm text-on-surface truncate">{product.name}</p>
            <p className="font-label-sm text-label-sm text-primary">{formatCurrency(product.price)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
