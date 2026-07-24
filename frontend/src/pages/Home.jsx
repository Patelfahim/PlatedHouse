import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import ProductCard from '../components/product/ProductCard';
import Spinner from '../components/common/Spinner';
import CountdownTimer from '../components/common/CountdownTimer';
import { formatCurrency } from '../utils/format';
import HERO_IMAGE from '../media/home.avif';
import CRAFT_IMAGE from '../media/craft.jpg'



export default function Home() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [flashSales, setFlashSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [catRes, prodRes, flashRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products/featured?limit=8'),
          api.get('/products/flash-sales?limit=4'),
        ]);
        setCategories(catRes.data.categories.slice(0, 3));
        setFeatured(prodRes.data.products);
        setFlashSales(flashRes.data.products || []);
      } catch {
        /* fail silently on homepage - sections simply render empty */
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[85vh] min-h-[560px] flex items-center justify-center overflow-hidden">
        <img src={HERO_IMAGE} alt="Lustrous jewellery" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-on-surface/20" />
        <div className="relative z-10 glass-panel rounded-xl max-w-xl mx-margin-mobile px-8 py-12 text-center animate-fadeIn">
          <p className="font-label-md text-label-md text-primary uppercase tracking-[0.2em] mb-unit-sm">
            Ethereal Elegance
          </p>
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-unit-md text-balance">
            Lustrous New Collection
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mb-unit-lg">
            Discover the artistry of hand-crafted brilliance. Our new arrivals redefine luxury
            through shimmering details and timeless silhouettes.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-unit-md">
            <Link
              to="/shop?sort=newest"
              className="shiny-gold-gradient text-white px-7 py-3 rounded-full font-label-md text-label-md shadow-md hover:shadow-lg transition-shadow"
            >
              Shop The Collection
            </Link>
            <Link
              to="/collections"
              className="border border-primary text-primary px-7 py-3 rounded-full font-label-md text-label-md hover:bg-primary/5 transition-colors"
            >
              View Lookbook
            </Link>
          </div>
        </div>
      </section>

      {/* Flash Sales strip */}
      {flashSales.length > 0 && (
        <section className="bg-on-secondary-fixed py-unit-md">
          <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
            <div className="flex items-center justify-between mb-unit-md">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-error text-2xl">local_fire_department</span>
                <h2 className="font-headline-md text-headline-md text-white">Flash Sales</h2>
              </div>
              <Link to="/flash-sales" className="font-label-sm text-label-sm text-primary-container hover:underline flex items-center gap-1">
                View All <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>
            <div className="flex gap-unit-md overflow-x-auto scrollbar-none pb-2">
              {flashSales.map((p) => (
                <Link key={p._id} to={'/product/' + p.slug}
                  className="flex-shrink-0 w-52 bg-white/10 rounded-xl overflow-hidden group hover:bg-white/20 transition-colors">
                  <div className="aspect-square overflow-hidden relative">
                    <img src={p.images?.[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <div className="absolute top-2 left-2 bg-error text-white text-[9px] font-bold uppercase px-2 py-0.5 rounded-full">
                      Sale
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="font-body-md text-sm text-white truncate mb-1">{p.name}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="font-label-md text-label-md text-error">{formatCurrency(p.flashSale.salePrice)}</span>
                        <span className="font-body-md text-xs text-white/50 line-through">{formatCurrency(p.price)}</span>
                      </div>
                    </div>
                    <div className="mt-1">
                      <CountdownTimer endsAt={p.flashSale.endsAt} compact />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Curated Essentials */}
      <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl">
        <div className="flex items-end justify-between mb-unit-lg">
          <h2 className="font-headline-lg text-headline-lg text-on-surface">Curated Essentials</h2>
          <Link to="/collections" className="hidden sm:flex items-center gap-1 font-label-md text-label-md text-primary hover:underline">
            Explore More <span className="material-symbols-outlined text-base">arrow_forward</span>
          </Link>
        </div>

        {loading ? (
          <Spinner />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/collections/${cat.slug}`}
                className="group relative rounded-xl overflow-hidden aspect-[4/5] bg-surface-container-low"
              >
                <img
                  src={cat.image || HERO_IMAGE}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-on-surface/70 via-transparent to-transparent" />
                {cat.badge && (
                  <span className="absolute top-4 left-4 shiny-gold-gradient text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                    {cat.badge}
                  </span>
                )}
                <div className="absolute bottom-0 left-0 p-unit-md text-white">
                  <h3 className="font-display-lg-mobile text-2xl mb-1">{cat.name}</h3>
                  <p className="font-body-md text-sm opacity-90">{cat.tagline}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured products */}
      {featured.length > 0 && (
        <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl bg-surface-container-lowest">
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-unit-lg text-center">
            New & Noteworthy
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-gutter">
            {featured.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
          <div className="text-center mt-unit-xl">
            <Link
              to="/shop"
              className="inline-block border border-primary text-primary px-8 py-3 rounded-full font-label-md text-label-md hover:bg-primary/5 transition-colors"
            >
              Shop All Jewellery
            </Link>
          </div>
        </section>
      )}

      {/* Signature Combo Sets banner */}
      <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
          <div className="bg-on-secondary-fixed text-white rounded-xl p-unit-lg flex flex-col justify-center">
            <span className="material-symbols-outlined text-primary-container text-3xl mb-unit-sm">
              auto_awesome
            </span>
            <h3 className="font-headline-md text-headline-md mb-2">Curated Pairings</h3>
            <p className="font-body-md text-body-md opacity-80 mb-unit-md">
              Our stylists pair necklaces, earrings and rings into complete, photo-ready looks - no
              guesswork required.
            </p>
            <Link to="/collections/combo-sets" className="font-label-md text-label-md text-primary-container hover:underline self-start">
              Explore Combo Sets →
            </Link>
          </div>
          <div className="shiny-gold-gradient text-white rounded-xl p-unit-lg flex flex-col justify-center">
            <span className="material-symbols-outlined text-3xl mb-unit-sm">redeem</span>
            <h3 className="font-headline-md text-headline-md mb-2">Gift Ready</h3>
            <p className="font-body-md text-body-md opacity-90 mb-unit-md">
              Every Signature Combo Set arrives in our keepsake packaging, ready to gift the moment
              it reaches your door.
            </p>
            <Link to="/shop?tags=Bespoke" className="font-label-md text-label-md text-white hover:underline self-start">
              Shop Bespoke →
            </Link>
          </div>
        </div>
      </section>

      {/* Craftsmanship */}
      <section className="relative py-unit-xl">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop grid grid-cols-1 md:grid-cols-2 gap-gutter items-center">
          <div className="relative rounded-xl overflow-hidden aspect-video group cursor-pointer">
            <img src={CRAFT_IMAGE} alt="Our craftsmanship" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-on-surface/30 flex items-center justify-center">
            </div>
          </div>
          <div>
            <span className="material-symbols-outlined text-primary text-3xl mb-unit-sm">diamond</span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-unit-md">
              Our Craftsmanship
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant mb-unit-lg">
              Every Plated House piece begins as a hand-drawn sketch and passes through eleven
              finishing stages before it reaches you - polished, plated and inspected for a shine
              that lasts.
            </p>
            <Link
              to="/our-story"
              className="inline-flex items-center gap-2 font-label-md text-label-md text-primary hover:underline"
            >
              Discover Our Process
              <span className="material-symbols-outlined text-base">arrow_forward</span>
            </Link>
          </div>
        </div>
      </section>
      {/* Bespoke + Loyalty Banner */}
      <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
          <div className="relative rounded-xl overflow-hidden p-unit-lg bg-gradient-to-br from-primary to-on-secondary-fixed text-white flex flex-col justify-between min-h-[200px]">
            <div>
              <span className="material-symbols-outlined text-primary-container text-3xl mb-unit-sm">draw</span>
              <h3 className="font-headline-md text-headline-md mb-2">Create Your Own Piece</h3>
              <p className="font-body-md text-sm opacity-80 mb-unit-md">
                Commission a bespoke jewellery piece made exclusively for you. Share your vision — our artisans will bring it to life.
              </p>
            </div>
            <Link to="/bespoke" className="self-start bg-white text-primary px-6 py-2.5 rounded-full font-label-md text-label-md hover:shadow-md transition-shadow">
              Start a Commission →
            </Link>
          </div>
          <div className="relative rounded-xl overflow-hidden p-unit-lg bg-gradient-to-br from-primary-container to-primary-fixed flex flex-col justify-between min-h-[200px]">
            <div>
              <span className="material-symbols-outlined text-primary text-3xl mb-unit-sm">stars</span>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-2">Loyalty Rewards</h3>
              <p className="font-body-md text-sm text-on-surface-variant mb-unit-md">
                Earn 1 point for every $1 you spend. Redeem points for discounts on future orders. The more you shop, the more you save.
              </p>
            </div>
            <Link to="/account/loyalty" className="self-start shiny-gold-gradient text-white px-6 py-2.5 rounded-full font-label-md text-label-md hover:shadow-md transition-shadow">
              View My Points →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
