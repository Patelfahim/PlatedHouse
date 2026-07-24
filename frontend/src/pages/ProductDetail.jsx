import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import Spinner from "../components/common/Spinner";
import {
  Breadcrumbs,
  RatingStars,
  EmptyState,
} from "../components/common/Bits";
import ProductGallery from "../components/product/ProductGallery";
import ProductCard from "../components/product/ProductCard";
import ReviewSection from "../components/product/ReviewSection";
import ProductQA from "../components/product/ProductQA";
import RecentlyViewed from "../components/product/RecentlyViewed";
import CountdownTimer from "../components/common/CountdownTimer";
import { formatCurrency } from "../utils/format";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useToast } from "../context/ToastContext";
import { useRecentlyViewed } from "../utils/useRecentlyViewed";

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const { items: recentlyViewed, addProduct } = useRecentlyViewed();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [qas, setQas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [flashExpired, setFlashExpired] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    setQuantity(1);
    setSelectedVariant(null);
    setFlashExpired(false);
    Promise.all([
      api.get(`/products/${slug}`),
      api
        .get(`/products/${slug}`)
        .then(({ data }) => api.get(`/products/${data.product._id}/reviews`)),
      api
        .get(`/products/${slug}`)
        .then(({ data }) => api.get(`/products/${data.product._id}/qa`)),
    ])
      .then(async () => {
        const { data: pd } = await api.get(`/products/${slug}`);
        const [{ data: rv }, { data: qaData }] = await Promise.all([
          api.get(`/products/${pd.product._id}/reviews`),
          api.get(`/products/${pd.product._id}/qa`),
        ]);
        setProduct(pd.product);
        setRelated(pd.relatedProducts || []);
        setReviews(rv.reviews);
        setQas(qaData.qas);
        addProduct(pd.product);
        if (pd.product.variants?.length > 0)
          setSelectedVariant(pd.product.variants[0]);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Spinner fullScreen />;
  if (notFound || !product) {
    return (
      <div className="py-unit-xl">
        <EmptyState
          icon="search_off"
          title="Product not found"
          description="This piece may have been retired."
        />
      </div>
    );
  }

  const inWishlist = isInWishlist(product._id);
  const now = new Date();
  const flashActive =
    product.flashSale?.isActive &&
    product.flashSale?.endsAt &&
    new Date(product.flashSale.endsAt) > now &&
    !flashExpired;
  const effectivePrice = flashActive
    ? product.flashSale.salePrice
    : product.price;
  const variantPrice = selectedVariant
    ? effectivePrice + (selectedVariant.priceOffset || 0)
    : effectivePrice;
  const variantStock = selectedVariant ? selectedVariant.stock : product.stock;

  const handleAddToCart = () => {
    if (variantStock <= 0) return;
    addItem(
      {
        ...product,
        price: variantPrice,
        variantLabel: selectedVariant?.label,
      },
      quantity,
      selectedVariant?.label || "",
    );
    showToast(`${product.name} added to your bag.`, "success");
  };

  const handleWishlist = async () => {
    const result = await toggleWishlist(product);
    if (result?.requiresAuth) {
      showToast("Please log in to save to your wishlist.", "info");
      navigate("/login");
      return;
    }
    showToast(
      result.added ? "Added to wishlist." : "Removed from wishlist.",
      "success",
    );
  };

  const loyaltyPoints = Math.floor(variantPrice / 100);

  return (
    <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl">
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          {
            label: product.category?.name || "Shop",
            to: product.category
              ? `/collections/${product.category.slug}`
              : "/shop",
          },
          { label: product.name },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter mt-unit-lg">
        <ProductGallery images={product.images} name={product.name} />

        <div>
          {flashActive && (
            <div className="bg-error/10 border border-error/30 rounded-xl px-unit-md py-unit-sm mb-unit-md flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-error text-lg">
                  local_fire_department
                </span>
                <span className="font-label-md text-label-md text-error">
                  Flash Sale Ends In
                </span>
              </div>
              <CountdownTimer
                endsAt={product.flashSale.endsAt}
                onExpired={() => setFlashExpired(true)}
                compact
              />
            </div>
          )}

          {product.collectionTag && (
            <span className="inline-block bg-primary-container/20 text-primary font-label-sm text-label-sm uppercase px-3 py-1 rounded-full mb-unit-sm">
              {product.collectionTag}
            </span>
          )}
          <h1 className="font-headline-lg text-headline-lg text-on-surface mb-unit-sm">
            {product.name}
          </h1>

          {product.ratingsQuantity > 0 && (
            <div className="mb-unit-sm">
              <RatingStars
                rating={product.ratingsAverage}
                showValue
                count={product.ratingsQuantity}
              />
            </div>
          )}

          <div className="flex items-center gap-3 mb-unit-md">
            <span className="font-headline-md text-headline-md text-on-surface">
              {formatCurrency(variantPrice)}
            </span>
            {flashActive ? (
              <span className="font-body-lg text-body-lg text-on-surface-variant line-through opacity-60">
                {formatCurrency(product.price)}
              </span>
            ) : product.compareAtPrice > product.price ? (
              <>
                <span className="font-body-lg text-body-lg text-on-surface-variant line-through opacity-60">
                  {formatCurrency(product.compareAtPrice)}
                </span>
                <span className="font-label-sm text-label-sm text-green-700 bg-green-50 px-2 py-1 rounded-full">
                  {product.discountPercent}% off
                </span>
              </>
            ) : null}
          </div>

          {/* Variant selector - Feature 2 */}
          {product.variants?.length > 0 && (
            <div className="mb-unit-md">
              <p className="font-label-md text-label-md text-on-surface mb-2">
                Choose Option
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.label}
                    onClick={() => setSelectedVariant(v)}
                    disabled={v.stock <= 0}
                    className={`px-4 py-2 rounded-full border font-label-sm text-label-sm transition-colors ${
                      selectedVariant?.label === v.label
                        ? "border-primary bg-primary text-white"
                        : v.stock <= 0
                          ? "border-outline-variant text-on-surface-variant opacity-40 cursor-not-allowed line-through"
                          : "border-outline-variant text-on-surface-variant hover:border-primary"
                    }`}
                  >
                    {v.label}
                    {v.priceOffset > 0 && (
                      <span className="ml-1 opacity-70">
                        +{formatCurrency(v.priceOffset)}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Traditional size options fallback */}
          {!product.variants?.length && product.sizeOptions?.length > 0 && (
            <div className="mb-unit-md">
              <p className="font-label-md text-label-md text-on-surface mb-2">
                Size
              </p>
              <div className="flex gap-2 flex-wrap">
                {product.sizeOptions.map((s) => (
                  <button
                    key={s}
                    onClick={() =>
                      setSelectedVariant({
                        label: s,
                        stock: product.stock,
                        priceOffset: 0,
                      })
                    }
                    className={`w-10 h-10 rounded-full border font-label-md text-label-md transition-colors ${selectedVariant?.label === s ? "border-primary bg-primary text-white" : "border-outline-variant text-on-surface-variant hover:border-primary"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-unit-md mb-unit-md">
            <div className="flex items-center border border-outline-variant rounded-full">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-10 h-10 flex items-center justify-center text-on-surface-variant hover:text-primary"
              >
                −
              </button>
              <span className="w-10 text-center font-label-md text-label-md">
                {quantity}
              </span>
              <button
                onClick={() =>
                  setQuantity((q) => Math.min(variantStock, q + 1))
                }
                className="w-10 h-10 flex items-center justify-center text-on-surface-variant hover:text-primary"
              >
                +
              </button>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={variantStock <= 0}
              className="flex-1 shiny-gold-gradient text-white py-3 rounded-full font-label-md text-label-md shadow-md hover:shadow-lg transition-shadow disabled:opacity-50"
            >
              {variantStock <= 0 ? "Sold Out" : "Add to Bag"}
            </button>
            <button
              onClick={handleWishlist}
              className="w-12 h-12 flex-shrink-0 rounded-full border border-outline-variant flex items-center justify-center hover:border-primary transition-colors"
            >
              <span
                className="material-symbols-outlined"
                style={{
                  fontVariationSettings: inWishlist ? "'FILL' 1" : "'FILL' 0",
                  color: inWishlist ? "#735c00" : "#1c1b1b",
                }}
              >
                favorite
              </span>
            </button>
          </div>

          {variantStock > 0 && variantStock <= 5 && (
            <p className="font-label-sm text-label-sm text-error mb-unit-sm">
              Only {variantStock} left — order soon.
            </p>
          )}

          {/* Loyalty Points hint */}
          <div className="flex items-center gap-1.5 bg-primary-container/10 rounded-lg px-3 py-2 mb-unit-md">
            <span className="material-symbols-outlined text-primary text-base">
              stars
            </span>
            <p className="font-body-md text-xs text-on-surface-variant">
              Earn{" "}
              <strong className="text-primary">
                {loyaltyPoints} loyalty points
              </strong>{" "}
              with this purchase
            </p>
          </div>

          <div className="border-t border-outline-variant/30 pt-unit-md">
            <h3 className="font-label-md text-label-md text-on-surface mb-2">
              Description
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              {product.description}
            </p>
            <div className="flex flex-wrap gap-2 mt-unit-sm">
              <span className="font-label-sm text-label-sm bg-surface-container-low text-on-surface-variant px-3 py-1.5 rounded-full">
                {product.material}
              </span>
              {product.tags?.map((tag) => (
                <span
                  key={tag}
                  className="font-label-sm text-label-sm bg-surface-container-low text-on-surface-variant px-3 py-1.5 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
            {product.weight && (
              <p className="font-body-md text-xs text-on-surface-variant opacity-70 mt-2">
                Weight: {product.weight}
              </p>
            )}
            {product.careInstructions && (
              <p className="font-body-md text-xs text-on-surface-variant opacity-70 mt-1">
                Care: {product.careInstructions}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-unit-xl pt-unit-xl border-t border-outline-variant/30">
        <ReviewSection
          productId={product._id}
          reviews={reviews}
          onReviewAdded={(r) => setReviews((prev) => [r, ...prev])}
        />
      </div>

      {/* Q&A - Feature 5 */}
      <div className="mt-unit-xl pt-unit-xl border-t border-outline-variant/30">
        <ProductQA productId={product._id} qas={qas} />
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div className="mt-unit-xl pt-unit-xl border-t border-outline-variant/30">
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-unit-lg">
            You May Also Love
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Recently Viewed - Feature 7 */}
      <RecentlyViewed items={recentlyViewed} currentId={product._id} />
    </div>
  );
}
