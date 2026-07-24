import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axios';

const CartContext = createContext(null);
const STORAGE_KEY = 'ph_cart';
const FREE_SHIPPING_THRESHOLD = 150;
const STANDARD_SHIPPING = 12;
const TAX_RATE = 0.05;

function readStoredCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredCart);
  const [coupon, setCoupon] = useState(null); // { code, discount }
  const [couponError, setCouponError] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product, quantity = 1, size = '') => {
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (i) => i.productId === product._id && i.size === size
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity = Math.min(
          updated[existingIndex].quantity + quantity,
          product.stock ?? 99
        );
        return updated;
      }
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          slug: product.slug,
          image: product.images?.[0] || '',
          price: product.price,
          stock: product.stock,
          quantity,
          size,
        },
      ];
    });
  };

  const updateQuantity = (productId, size, quantity) => {
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && i.size === size
          ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock ?? 99)) }
          : i
      )
    );
  };

  const removeItem = (productId, size) => {
    setItems((prev) => prev.filter((i) => !(i.productId === productId && i.size === size)));
  };

  const clearCart = () => {
    setItems([]);
    setCoupon(null);
    setCouponError('');
  };

  const itemsPrice = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [items]
  );
  const discount = coupon?.discount || 0;
  const shippingPrice = itemsPrice - discount >= FREE_SHIPPING_THRESHOLD ? 0 : items.length ? STANDARD_SHIPPING : 0;
  const taxPrice = Math.round((itemsPrice - discount) * TAX_RATE * 100) / 100;
  const totalPrice = Math.max(itemsPrice - discount + shippingPrice + taxPrice, 0);
  const totalQuantity = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  const applyCoupon = async (code) => {
    setCouponError('');
    try {
      const { data } = await api.post('/coupons/validate', { code, orderTotal: itemsPrice });
      setCoupon({ code: data.coupon.code, discount: data.discount });
      return true;
    } catch (err) {
      setCouponError(err.message);
      setCoupon(null);
      return false;
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    setCouponError('');
  };

  const value = {
    items,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    itemsPrice,
    shippingPrice,
    taxPrice,
    discount,
    totalPrice,
    totalQuantity,
    coupon,
    couponError,
    applyCoupon,
    removeCoupon,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
