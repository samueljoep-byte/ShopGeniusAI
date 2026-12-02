import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CompareContext = createContext(null);
const STORAGE_KEY = "shopgenius_compare_products";
const MAX_COMPARE = 4;

function readSavedProducts() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value.slice(0, MAX_COMPARE) : [];
  } catch {
    return [];
  }
}

export function CompareProvider({ children }) {
  const [compareItems, setCompareItems] = useState(readSavedProducts);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compareItems));
    } catch {
      // Comparison still works for the current session if storage is unavailable.
    }
  }, [compareItems]);

  const addToCompare = (product) => {
    const id = product?._id || product?.id;
    if (!id) return { ok: false, reason: "invalid" };
    if (compareItems.some((item) => String(item._id || item.id) === String(id))) {
      return { ok: false, reason: "exists" };
    }
    if (compareItems.length >= MAX_COMPARE) return { ok: false, reason: "limit" };
    setCompareItems((items) => [...items, product]);
    return { ok: true };
  };

  const removeFromCompare = (productId) => {
    setCompareItems((items) =>
      items.filter((item) => String(item._id || item.id) !== String(productId))
    );
  };

  const clearCompare = () => setCompareItems([]);

  const value = useMemo(() => ({
    compareItems,
    compareCount: compareItems.length,
    addToCompare,
    removeFromCompare,
    clearCompare,
    isInCompare: (productId) =>
      compareItems.some((item) => String(item._id || item.id) === String(productId)),
    maxCompare: MAX_COMPARE
  }), [compareItems]);

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) throw new Error("useCompare must be used inside CompareProvider");
  return context;
}
