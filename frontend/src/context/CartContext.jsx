
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  getCart,
  addToCart as addCartAPI,
  updateCartItem as updateCartAPI,
  removeFromCart as removeCartAPI,
  clearCart as clearCartAPI
} from "../services/cartService";

import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadCart() {
      if (!isAuthenticated) {
        setCart([]);
        return;
      }

      setLoading(true);

      try {
        const result = await getCart();

        if (!cancelled) {
          setCart(result.data.items || []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Unable to load cart");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadCart();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  async function addToCart(product) {
    if (!isAuthenticated) {
      throw new Error("Please log in to add products to cart");
    }

    const result = await addCartAPI(product._id || product.id, 1);
    setCart(result.data.items || []);
  }

  async function updateQuantity(productId, quantity) {
    const result = await updateCartAPI(productId, quantity);
    setCart(result.data.items || []);
  }

  async function removeFromCart(productId) {
    const result = await removeCartAPI(productId);
    setCart(result.data.items || []);
  }

  async function clearCart() {
    const result = await clearCartAPI();
    setCart(result.data.items || []);
  }

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) =>
      total + (item.product?.price || 0) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        cartTotal,
        loading,
        error,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
