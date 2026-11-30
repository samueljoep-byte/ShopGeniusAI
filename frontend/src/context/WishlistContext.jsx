
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  getWishlist,
  addToWishlist as addWishlistAPI,
  removeFromWishlist as removeWishlistAPI,
  clearWishlist as clearWishlistAPI
} from "../services/wishlistService";

import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth();

  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadWishlist() {
      if (!isAuthenticated) {
        setWishlist([]);
        return;
      }

      setLoading(true);

      try {
        const result = await getWishlist();

        if (!cancelled) {
          setWishlist(result.data.products || []);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Wishlist loading failed:", error);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadWishlist();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  async function addToWishlist(product) {
    if (!isAuthenticated) {
      throw new Error("Please log in to use your wishlist");
    }

    const result = await addWishlistAPI(product._id || product.id);
    setWishlist(result.data.products || []);
  }

  async function removeFromWishlist(productId) {
    const result = await removeWishlistAPI(productId);
    setWishlist(result.data.products || []);
  }

  async function clearWishlist() {
    const result = await clearWishlistAPI();
    setWishlist(result.data.products || []);
  }

  const isInWishlist = (productId) =>
    wishlist.some((product) => product._id === productId);

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistCount: wishlist.length,
        loading,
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

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist must be used inside WishlistProvider");
  }

  return context;
}
