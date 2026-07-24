import { Link, useNavigate } from "react-router-dom";
import { formatCurrency } from "../../utils/format";
import { useWishlist } from "../../context/WishlistContext";
import { useCart } from "../../context/CartContext";
import { useToast } from "../../context/ToastContext";
import { RatingStars } from "../common/Bits";

export default function ProductCard({ product }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const inWishlist = isInWishlist(product._id);
  const now = new Date();
  const flashActive =
    product.flashSale?.isActive &&
    product.flashSale?.endsAt &&
    new Date(product.flashSale.endsAt) > now;
  const effectivePrice = flashActive
    ? product.flashSale.salePrice
    : product.price;
  const badge = flashActive
    ? "Flash Sale"
    : product.tags?.[0] || (product.discountPercent > 0 ? "Sale" : "");

  const handleWishlist = async (e) => {
    e.preventDefault();
    const result = await toggleWishlist(product);
    if (result?.requiresAuth) {
      showToast("Please log in to save items to your wishlist.", "info");
      navigate("/login");
      return;
    }
    showToast(
      result.added ? "Added to wishlist." : "Removed from wishlist.",
      "success",
    );
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (product.stock <= 0) return;
    addItem({ ...product, price: effectivePrice }, 1);
    showToast(`${product.name} added to your bag.`, "success");
  };

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group block bg-white rounded-xl overflow-hidden border border-outline-variant/40 hover:shadow-lg transition-shadow duration-300"
    >
      <div className="relative aspect-square overflow-hidden bg-surface-container-low">
        {badge && (
          <span className="absolute top-3 left-3 z-10 shiny-gold-gradient text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
            {badge}
          </span>
        )}
        <button
          onClick={handleWishlist}
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full liquid-glass !bg-white/70 flex items-center justify-center hover:scale-110 transition-transform"
          aria-label="Toggle wishlist"
        >
          <span
            className="material-symbols-outlined text-lg"
            style={{
              fontVariationSettings: inWishlist ? "'FILL' 1" : "'FILL' 0",
              color: inWishlist ? "#735c00" : "#1c1b1b",
            }}
          >
            favorite
          </span>
        </button>
        <img
          src={product.images?.[0]}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-on-surface/40 flex items-center justify-center">
            <span className="bg-white text-on-surface px-3 py-1 rounded-full font-label-sm text-label-sm">
              Sold Out
            </span>
          </div>
        )}
        <button
          onClick={handleAddToCart}
          disabled={product.stock <= 0}
          className="absolute bottom-0 left-0 right-0 shiny-gold-gradient text-white font-label-md text-label-md py-2.5 translate-y-full group-hover:translate-y-0 transition-transform duration-300 disabled:opacity-50"
        >
          {product.stock <= 0 ? "Sold Out" : "Quick Add"}
        </button>
      </div>
      <div className="p-4">
        {product.collectionTag && (
          <p className="font-label-sm text-label-sm text-primary opacity-80 mb-1 uppercase">
            {product.collectionTag}
          </p>
        )}
        <h3 className="font-headline-md text-base md:text-lg text-on-surface mb-1 truncate">
          {product.name}
        </h3>
        {product.ratingsQuantity > 0 && (
          <div className="mb-1">
            <RatingStars rating={product.ratingsAverage} size="text-xs" />
          </div>
        )}
        <div className="flex items-center gap-2">
          <span className="font-label-md text-label-md text-on-surface">
            {formatCurrency(effectivePrice)}
          </span>
          {flashActive ? (
            <span className="font-body-md text-sm text-on-surface-variant line-through opacity-60">
              {formatCurrency(product.price)}
            </span>
          ) : product.compareAtPrice > product.price ? (
            <span className="font-body-md text-sm text-on-surface-variant line-through opacity-60">
              {formatCurrency(product.compareAtPrice)}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
