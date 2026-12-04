
import { useState } from "react";
import { Link } from "react-router-dom";
import ProductImage from "../components/ProductImage";
import { useCart } from "../hooks/useCart";

function formatPrice(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function CartPage() {
  const {
    cart = [],
    updateQuantity,
    removeFromCart,
    clearCart,
    cartTotal = 0,
    loading = false,
    error = "",
  } = useCart();

  const [updatingProduct, setUpdatingProduct] = useState(null);
  const [removingProduct, setRemovingProduct] = useState(null);
  const [clearing, setClearing] = useState(false);
  const [actionError, setActionError] = useState("");

  const shippingFee = cartTotal >= 1000 ? 0 : 80;
  const total = cartTotal + shippingFee;
  const totalItems = cart.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  async function handleQuantityChange(productId, quantity) {
    if (quantity < 1) return;

    setActionError("");
    setUpdatingProduct(productId);

    try {
      await updateQuantity(productId, quantity);
    } catch (err) {
      setActionError(err.message || "Unable to update quantity.");
    } finally {
      setUpdatingProduct(null);
    }
  }

  async function handleRemove(productId) {
    setActionError("");
    setRemovingProduct(productId);

    try {
      await removeFromCart(productId);
    } catch (err) {
      setActionError(err.message || "Unable to remove this product.");
    } finally {
      setRemovingProduct(null);
    }
  }

  async function handleClearCart() {
    if (!window.confirm("Are you sure you want to clear your cart?")) {
      return;
    }

    setActionError("");
    setClearing(true);

    try {
      await clearCart();
    } catch (err) {
      setActionError(err.message || "Unable to clear your cart.");
    } finally {
      setClearing(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-6xl px-4 py-16 sm:px-6">
        <div className="animate-pulse space-y-6">
          <div className="h-9 w-56 rounded bg-gray-200" />
          <div className="grid gap-8 md:grid-cols-3">
            <div className="space-y-4 md:col-span-2">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-36 rounded-2xl bg-gray-100" />
              ))}
            </div>
            <div className="h-72 rounded-2xl bg-gray-100" />
          </div>
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center px-4 py-16">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-indigo-50 text-5xl">
            🛒
          </div>

          <h1 className="mt-7 text-3xl font-extrabold tracking-tight text-gray-900">
            Your cart is empty
          </h1>
        <p className="mt-3 leading-7 text-gray-500">
        Looks like you haven&apos;t added anything yet. Explore our collection
        and find something you&apos;ll love.
        </p>

          <Link
            to="/products"
            className="mt-7 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
          >
            Explore Products
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
              Your shopping bag
            </p>

            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Shopping Cart
            </h1>

            <p className="mt-2 text-gray-500">
              {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
            </p>
          </div>

          <Link
            to="/products"
            className="text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
          >
            ← Continue Shopping
          </Link>
        </div>

        {(error || actionError) && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {actionError || error}
          </div>
        )}

        <div className="grid items-start gap-8 lg:grid-cols-3">
          <section className="space-y-4 lg:col-span-2">
            {cart.map((item) => {
              const product = item.product;

              if (!product) return null;

              const productId = product._id || product.id;
              const quantity = Number(item.quantity) || 1;
              const stock = Number(product.stock);
              const hasStockLimit = Number.isFinite(stock);
              const isUpdating = updatingProduct === productId;
              const isRemoving = removingProduct === productId;

              return (
                <article
                  key={productId}
                  className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5"
                >
                  <div className="flex flex-col gap-5 sm:flex-row">
                    <Link
                      to={`/products/${productId}`}
                      className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-50 sm:w-36"
                    >
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-contain p-3"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                      <div>
                        <Link
                          to={`/products/${productId}`}
                          className="text-lg font-bold text-gray-900 transition hover:text-indigo-600"
                        >
                          {product.name}
                        </Link>

                        {product.category && (
                          <p className="mt-1 text-sm text-gray-500">
                            {product.category}
                          </p>
                        )}

                        <p className="mt-2 text-base font-semibold text-indigo-600">
                          {formatPrice(product.price)}
                        </p>

                        {hasStockLimit && (
                          <p className="mt-1 text-xs text-gray-500">
                            {stock > 0
                              ? `${stock} available`
                              : "Currently out of stock"}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="inline-flex items-center rounded-lg border border-gray-200">
                          <button
                            type="button"
                            onClick={() =>
                              handleQuantityChange(productId, quantity - 1)
                            }
                            disabled={quantity <= 1 || isUpdating || isRemoving}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="px-3 py-2 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            −
                          </button>

                          <span
                            aria-live="polite"
                            className="min-w-10 text-center text-sm font-semibold"
                          >
                            {quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              handleQuantityChange(productId, quantity + 1)
                            }
                            disabled={
                              isUpdating ||
                              isRemoving ||
                              (hasStockLimit && quantity >= stock)
                            }
                            aria-label={`Increase quantity of ${product.name}`}
                            className="px-3 py-2 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemove(productId)}
                          disabled={isRemoving || isUpdating}
                          className="text-sm font-medium text-red-500 transition hover:text-red-700 disabled:opacity-50"
                        >
                          {isRemoving ? "Removing..." : "Remove"}
                        </button>
                      </div>
                    </div>

                    <div className="text-left sm:min-w-28 sm:text-right">
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                        Item total
                      </p>
                      <p className="mt-1 text-lg font-bold text-gray-900">
                        {formatPrice(Number(product.price) * quantity)}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleClearCart}
                disabled={clearing || Boolean(updatingProduct) || Boolean(removingProduct)}
                className="text-sm font-semibold text-red-500 transition hover:text-red-700 disabled:opacity-50"
              >
                {clearing ? "Clearing cart..." : "Clear shopping cart"}
              </button>
            </div>
          </section>

          <aside className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:sticky lg:top-24">
            <h2 className="text-xl font-bold text-gray-900">
              Order Summary
            </h2>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between gap-4 text-gray-600">
                <span>Subtotal ({totalItems} items)</span>
                <span className="font-semibold text-gray-900">
                  {formatPrice(cartTotal)}
                </span>
              </div>

              <div className="flex justify-between gap-4 text-gray-600">
                <span>Shipping</span>
                <span className="font-semibold text-gray-900">
                  {shippingFee === 0 ? "FREE" : formatPrice(shippingFee)}
                </span>
              </div>

              {shippingFee > 0 && (
                <div className="rounded-lg bg-indigo-50 p-3 text-xs leading-5 text-indigo-700">
                  Add {formatPrice(1000 - cartTotal)} more to unlock free
                  shipping.
                </div>
              )}

              <div className="border-t border-dashed border-gray-200 pt-4">
                <div className="flex justify-between gap-4">
                  <span className="text-base font-bold text-gray-900">
                    Total
                  </span>
                  <span className="text-xl font-extrabold text-indigo-600">
                    {formatPrice(total)}
                  </span>
                </div>
                <p className="mt-1 text-right text-xs text-gray-400">
                  Shipping included
                </p>
              </div>
            </div>

            <Link
              to="/checkout"
              className="mt-7 flex w-full items-center justify-center rounded-xl bg-indigo-600 px-5 py-4 font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700"
            >
              Proceed to Checkout →
            </Link>

            <div className="mt-5 space-y-3 border-t border-gray-100 pt-5 text-xs text-gray-500">
              <p className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Secure checkout
              </p>
              <p className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Your order is protected
              </p>
              <p className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Payment options available at checkout
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default CartPage;
