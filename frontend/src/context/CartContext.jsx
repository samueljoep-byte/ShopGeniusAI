
import { useEffect, useState } from "react";

import {
  getCart,
  addToCart as addCartAPI,
  updateCartItem as updateCartAPI,
  removeFromCart as removeCartAPI,
  clearCart as clearCartAPI,
} from "../services/cartService";

import { useAuth } from "../hooks/useAuth";
import CartContext from "./cartContextStore";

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
        setError("");
        setLoading(false);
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
          setError(
            err.response?.data?.message || "Unable to load cart"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCart();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  async function addToCart(product, quantity = 1) {
    if (!isAuthenticated) {
      throw new Error("Please log in to add products to cart");
    }

    const productId = product?._id || product?.id;
    const amount = Number(quantity);

    if (!productId) {
      throw new Error("Invalid product.");
    }

    if (!Number.isInteger(amount) || amount < 1) {
      throw new Error("Quantity must be at least 1.");
    }

    const result = await addCartAPI(productId, amount);
    setCart(result.data.items || []);

    return result.data;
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
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
