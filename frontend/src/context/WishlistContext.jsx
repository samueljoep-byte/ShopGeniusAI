
import { useCallback, useEffect, useState } from "react";

import {
  getWishlist,
  addToWishlist as addWishlistAPI,
  removeFromWishlist as removeWishlistAPI,
  clearWishlist as clearWishlistAPI
} from "../services/wishlistService";

import { useAuth } from "../hooks/useAuth";
import WishlistContext from "./wishlistContextStore";

function getProductsFromResponse(result) {
  const candidates = [
    result?.data?.products,
    result?.data?.data?.products,
    result?.products,
    result?.data
  ];

  return candidates.find(Array.isArray) || [];
}

function getProductId(product) {
  return String(product?._id || product?.id || "");
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Unable to load your wishlist. Please try again."
  );
}

export function WishlistProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlist([]);
      setLoadError("");
      return [];
    }

    setLoading(true);
    setLoadError("");

    try {
      const result = await getWishlist();
      const products = getProductsFromResponse(result);

      setWishlist(products);
      return products;
    } catch (error) {
      const message = getErrorMessage(error);
      console.error("Wishlist loading failed:", error);
      setLoadError(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    let cancelled = false;

    async function loadWishlist() {
      if (authLoading) return;

      if (!isAuthenticated) {
        setWishlist([]);
        setLoadError("");
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError("");

      try {
        const result = await getWishlist();

        if (!cancelled) {
          setWishlist(getProductsFromResponse(result));
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Wishlist loading failed:", error);
          setWishlist([]);
          setLoadError(getErrorMessage(error));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadWishlist();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, authLoading]);

  async function addToWishlist(product) {
    if (!isAuthenticated) {
      throw new Error("Please log in to use your wishlist");
    }

    const productId = getProductId(product);

    if (!productId) {
      throw new Error("This product does not have a valid ID");
    }

    const result = await addWishlistAPI(productId);
    setWishlist(getProductsFromResponse(result));
    setLoadError("");

    return result;
  }

  async function removeFromWishlist(productId) {
    if (!isAuthenticated) {
      throw new Error("Please log in to use your wishlist");
    }

    if (!productId) {
      throw new Error("A valid product ID is required");
    }

    const result = await removeWishlistAPI(String(productId));
    setWishlist(getProductsFromResponse(result));
    setLoadError("");

    return result;
  }

  async function clearWishlist() {
    if (!isAuthenticated) {
      throw new Error("Please log in to use your wishlist");
    }

    const result = await clearWishlistAPI();
    setWishlist(getProductsFromResponse(result));
    setLoadError("");

    return result;
  }

  function isInWishlist(productId) {
    const targetId = String(productId || "");

    if (!targetId) return false;

    return wishlist.some(
      (product) => getProductId(product) === targetId
    );
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistCount: wishlist.length,
        loading,
        loadError,
        refreshWishlist,
        addToWishlist,
        removeFromWishlist,
        clearWishlist,
        isInWishlist
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}
