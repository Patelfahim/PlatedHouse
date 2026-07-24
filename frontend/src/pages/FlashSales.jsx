import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import ProductCard from '../components/product/ProductCard';
import CountdownTimer from '../components/common/CountdownTimer';
import Spinner from '../components/common/Spinner';
import { EmptyState } from '../components/common/Bits';

export default function FlashSales() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFlash = () => {
    setLoading(true);
    api.get('/products/flash-sales?limit=12')
      .then(({ data }) => setProducts(data.products))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchFlash(); }, []);

  // Remap flash sale price so ProductCard shows it
  const remapped = products.map((p) => ({
    ...p,
    compareAtPrice: p.price,
    price: p.flashSale.salePrice,
  }));

  return (
    <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl">
      <div className="flex items-center justify-between flex-wrap gap-unit-md mb-unit-lg">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-error text-4xl">local_fire_department</span>
          <div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">Flash Sales</h1>
            <p className="font-body-md text-sm text-on-surface-variant">Limited-time deals — grab them before they're gone</p>
          </div>
        </div>
      </div>

      {loading ? (
        <Spinner fullScreen />
      ) : remapped.length === 0 ? (
        <EmptyState
          icon="local_fire_department"
          title="No flash sales right now"
          description="Check back soon — we run surprise flash sales regularly."
          action={
            <Link to="/shop" className="shiny-gold-gradient text-white px-7 py-3 rounded-full font-label-md text-label-md">
              Shop All
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-gutter">
          {products.map((p) => (
            <Link key={p._id} to={`/product/${p.slug}`} className="group block bg-white rounded-xl overflow-hidden border border-outline-variant/40 hover:shadow-lg transition-shadow">
              <div className="relative aspect-square overflow-hidden bg-surface-container-low">
                <div className="absolute top-2 left-2 z-10 bg-error text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                  Flash Sale
                </div>
                <img src={p.images?.[0]} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-4">
                <h3 className="font-headline-md text-base text-on-surface mb-1 truncate">{p.name}</h3>
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-label-md text-label-md text-error">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(p.flashSale.salePrice)}</span>
                  <span className="font-body-md text-sm text-on-surface-variant line-through opacity-60">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(p.price)}</span>
                </div>
                <CountdownTimer endsAt={p.flashSale.endsAt} compact onExpired={fetchFlash} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
