import { useEffect, useState } from "react";
import CompareContext from "./compareContextStore";

const STORAGE_KEY = "shopgenius_compare_products";
const MAX_COMPARE_PRODUCTS = 3;

function getSavedProducts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed)
      ? parsed.slice(0, MAX_COMPARE_PRODUCTS)
      : [];
  } catch {
    return [];
  }
}

export function CompareProvider({ children }) {
  const [compareProducts, setCompareProducts] = useState(
    getSavedProducts
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(compareProducts)
      );
    } catch (error) {
      console.error(
        "Unable to save comparison products:",
        error
      );
    }
  }, [compareProducts]);

  function addToCompare(product) {
    const productId = product?._id || product?.id;

    if (!productId) return false;

    const alreadyAdded = compareProducts.some(
      (item) =>
        String(item._id || item.id) === String(productId)
    );

    if (alreadyAdded) return true;

    if (compareProducts.length >= MAX_COMPARE_PRODUCTS) {
      return false;
    }

    setCompareProducts((current) => [...current, product]);
    return true;
  }

  function removeFromCompare(productId) {
    setCompareProducts((current) =>
      current.filter(
        (item) =>
          String(item._id || item.id) !== String(productId)
      )
    );
  }

  function clearCompare() {
    setCompareProducts([]);
  }

  function isCompared(productId) {
    return compareProducts.some(
      (item) =>
        String(item._id || item.id) === String(productId)
    );
  }

  return (
    <CompareContext.Provider
      value={{
        compareProducts,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isCompared,
        maxCompareProducts: MAX_COMPARE_PRODUCTS
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}