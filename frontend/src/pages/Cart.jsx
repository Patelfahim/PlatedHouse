import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/format';
import { EmptyState } from '../components/common/Bits';

export default function Cart() {
  const {
    items,
    updateQuantity,
    removeItem,
    itemsPrice,
    shippingPrice,
    taxPrice,
    discount,
    totalPrice,
    coupon,
    couponError,
    applyCoupon,
    removeCoupon,
    freeShippingThreshold,
  } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [couponCode, setCouponCode] = useState('');
  const [applying, setApplying] = useState(false);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setApplying(true);
    await applyCoupon(couponCode.trim());
    setApplying(false);
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl">
        <EmptyState
          icon="shopping_bag"
          title="Your bag is empty"
          description="Discover hand-crafted pieces waiting to find their forever home."
          action={
            <Link to="/shop" className="shiny-gold-gradient text-white px-7 py-3 rounded-full font-label-md text-label-md">
              Continue Shopping
            </Link>
          }
        />
      </div>
    );
  }

  const remainingForFreeShipping = Math.max(freeShippingThreshold - (itemsPrice - discount), 0);

  return (
    <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl">
      <h1 className="font-headline-lg text-headline-lg text-on-surface mb-unit-lg">Your Bag</h1>

      {remainingForFreeShipping > 0 ? (
        <p className="bg-primary-container/15 text-primary font-body-md text-sm rounded-lg px-4 py-2.5 mb-unit-lg">
          Add {formatCurrency(remainingForFreeShipping)} more to unlock free shipping!
        </p>
      ) : (
        <p className="bg-green-50 text-green-700 font-body-md text-sm rounded-lg px-4 py-2.5 mb-unit-lg">
          🎉 You've unlocked free shipping!
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
        <div className="lg:col-span-2 flex flex-col gap-unit-md">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.size}`}
              className="flex gap-unit-md bg-white border border-outline-variant/40 rounded-xl p-unit-md"
            >
              <Link to={`/product/${item.slug}`} className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-surface-container-low">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
              </Link>
              <div className="flex-1 flex flex-col">
                <div className="flex justify-between">
                  <Link to={`/product/${item.slug}`} className="font-headline-md text-base text-on-surface hover:text-primary">
                    {item.name}
                  </Link>
                  <button
                    onClick={() => removeItem(item.productId, item.size)}
                    className="material-symbols-outlined text-on-surface-variant hover:text-error text-lg"
                    aria-label="Remove item"
                  >
                    delete
                  </button>
                </div>
                {item.size && (
                  <p className="font-body-md text-sm text-on-surface-variant">Size: {item.size}</p>
                )}
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center border border-outline-variant rounded-full">
                    <button
                      onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center text-on-surface-variant hover:text-primary"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-label-md text-sm">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center text-on-surface-variant hover:text-primary"
                    >
                      +
                    </button>
                  </div>
                  <span className="font-label-md text-label-md text-on-surface">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white border border-outline-variant/40 rounded-xl p-unit-md h-fit">
          <h2 className="font-headline-md text-headline-md text-on-surface mb-unit-md">Order Summary</h2>

          <form onSubmit={handleApplyCoupon} className="flex gap-2 mb-unit-md">
            <input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Coupon code"
              className="flex-1 bg-surface-container-low border border-outline-variant rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary outline-none"
            />
            <button
              type="submit"
              disabled={applying}
              className="border border-primary text-primary px-4 rounded-lg font-label-sm text-label-sm hover:bg-primary/5 disabled:opacity-60"
            >
              Apply
            </button>
          </form>
          {couponError && <p className="text-error font-body-md text-xs mb-unit-sm">{couponError}</p>}
          {coupon && (
            <p className="flex items-center justify-between text-green-700 font-body-md text-sm mb-unit-sm bg-green-50 rounded-lg px-3 py-2">
              "{coupon.code}" applied
              <button onClick={removeCoupon} className="text-xs underline">
                Remove
              </button>
            </p>
          )}

          <div className="flex flex-col gap-2 font-body-md text-sm text-on-surface-variant border-t border-outline-variant/30 pt-unit-md">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(itemsPrice)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-700">
                <span>Discount</span>
                <span>-{formatCurrency(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{shippingPrice === 0 ? 'Free' : formatCurrency(shippingPrice)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span>{formatCurrency(taxPrice)}</span>
            </div>
            <div className="flex justify-between font-label-md text-label-md text-on-surface border-t border-outline-variant/30 pt-2 mt-1">
              <span>Total</span>
              <span>{formatCurrency(totalPrice)}</span>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            className="w-full mt-unit-md shiny-gold-gradient text-white py-3 rounded-full font-label-md text-label-md shadow-md hover:shadow-lg transition-shadow"
          >
            Proceed to Checkout
          </button>
          <Link
            to="/shop"
            className="block text-center mt-unit-sm font-label-sm text-label-sm text-on-surface-variant hover:text-primary"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
