
import { useEffect, useState } from "react";
import CompareContext from "./compareContextStore";

const STORAGE_KEY = "shopgenius_compare_products";
const MAX_COMPARE = 4;

function readSavedProducts() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(saved)
      ? saved.slice(0, MAX_COMPARE)
      : [];
  } catch {
    return [];
  }
}

export function CompareProvider({ children }) {
  const [compareItems, setCompareItems] = useState(
    readSavedProducts
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(compareItems)
      );
    } catch {
      // Keep comparison available for this session.
    }
  }, [compareItems]);

  function addToCompare(product) {
    const id = product?._id || product?.id;

    if (!id) {
      return { ok: false, reason: "invalid" };
    }

    if (
      compareItems.some(
        (item) =>
          String(item._id || item.id) === String(id)
      )
    ) {
      return { ok: false, reason: "exists" };
    }

    if (compareItems.length >= MAX_COMPARE) {
      return { ok: false, reason: "limit" };
    }

    setCompareItems((current) => [...current, product]);

    return { ok: true };
  }

  function removeFromCompare(productId) {
    setCompareItems((current) =>
      current.filter(
        (item) =>
          String(item._id || item.id) !== String(productId)
      )
    );
  }

  function clearCompare() {
    setCompareItems([]);
  }

  function isInCompare(productId) {
    return compareItems.some(
      (item) =>
        String(item._id || item.id) === String(productId)
    );
  }

  const value = {
    compareItems,
    compareProducts: compareItems,
    compareCount: compareItems.length,
    addToCompare,
    removeFromCompare,
    clearCompare,
    isInCompare,
    isCompared: isInCompare,
    maxCompare: MAX_COMPARE,
    maxCompareProducts: MAX_COMPARE,
  };

  return (
    <CompareContext.Provider value={value}>
      {children}
    </CompareContext.Provider>
  );
}
