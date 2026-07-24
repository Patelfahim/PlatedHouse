import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Spinner from '../components/common/Spinner';
import { EmptyState } from '../components/common/Bits';

export default function CollectionsLanding() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/categories');
        setCategories(data.categories);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl">
      <div className="text-center max-w-2xl mx-auto mb-unit-xl">
        <h1 className="font-headline-lg text-headline-lg md:text-display-lg-mobile text-on-surface mb-unit-md">
          Curation of Brilliance
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">
          Explore our diverse collections of premium imitation jewellery, crafted with the
          precision of liquid light and timeless elegance.
        </p>
      </div>

      {loading ? (
        <Spinner fullScreen />
      ) : categories.length === 0 ? (
        <EmptyState icon="category" title="No collections yet" description="Check back soon." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/collections/${cat.slug}`}
              className="group relative rounded-xl overflow-hidden aspect-[16/10] bg-surface-container-low"
            >
              <img
                src={cat.image || 'https://placehold.co/800x500?text=' + encodeURIComponent(cat.name)}
                alt={cat.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-on-surface/80 via-on-surface/10 to-transparent" />
              {cat.badge && (
                <span className="absolute top-4 left-4 shiny-gold-gradient text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                  {cat.badge}
                </span>
              )}
              <div className="absolute bottom-0 left-0 p-unit-lg text-white flex items-end justify-between w-full">
                <div>
                  <h3 className="font-display-lg-mobile text-3xl mb-1">{cat.name}</h3>
                  <p className="font-body-md text-sm opacity-90 max-w-xs">{cat.tagline}</p>
                </div>
                <span className="w-11 h-11 rounded-full shiny-gold-gradient flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-white">arrow_forward</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
