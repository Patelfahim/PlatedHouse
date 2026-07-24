import { useEffect, useState, useCallback } from 'react';

const KEY = 'ph_recently_viewed';
const MAX = 8;

function readStorage() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function useRecentlyViewed() {
  const [items, setItems] = useState(readStorage);

  const addProduct = useCallback((product) => {
    if (!product?._id) return;
    setItems((prev) => {
      const filtered = prev.filter((p) => p._id !== product._id);
      const next = [
        {
          _id: product._id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          images: product.images?.slice(0, 1) || [],
          ratingsAverage: product.ratingsAverage,
        },
        ...filtered,
      ].slice(0, MAX);
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    localStorage.removeItem(KEY);
    setItems([]);
  }, []);

  return { items, addProduct, clearAll };
}
