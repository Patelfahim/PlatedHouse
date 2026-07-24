import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/product/ProductCard';
import Spinner from '../components/common/Spinner';
import { EmptyState } from '../components/common/Bits';

export default function Wishlist() {
  const { wishlist, loading } = useWishlist();

  if (loading) return <Spinner fullScreen />;

  return (
    <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl">
      <h1 className="font-headline-lg text-headline-lg text-on-surface mb-unit-lg">Your Wishlist</h1>

      {wishlist.length === 0 ? (
        <EmptyState
          icon="favorite"
          title="Your wishlist is empty"
          description="Save pieces you love and come back to them anytime."
          action={
            <Link to="/shop" className="shiny-gold-gradient text-white px-7 py-3 rounded-full font-label-md text-label-md">
              Discover Jewellery
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-gutter">
          {wishlist.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
