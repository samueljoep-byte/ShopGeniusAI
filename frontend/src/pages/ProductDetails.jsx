
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import recentlyViewedService from "../services/recentlyViewedService";
import ProductImage from "../components/ProductImage";
import ProductReviews from "../components/ProductReviews";

import {
  fetchProductById,
  clearSelectedProduct
} from "../features/products/productSlice";

function ProductDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();

  const { selectedProduct, detailsStatus, error } =
    useSelector((state) => state.products);

  const { addToCart } = useCart();
  const { user } = useAuth();

  const [adding, setAdding] = useState(false);
  const [cartMessage, setCartMessage] = useState("");
  const [cartError, setCartError] = useState("");

  useEffect(() => {
    dispatch(fetchProductById(id));

    return () => {
      dispatch(clearSelectedProduct());
    };
  }, [dispatch, id]);

  const productId = selectedProduct?._id;

  useEffect(() => {
    if (!user || !productId) return;

    recentlyViewedService
      .add(productId)
      .catch((requestError) => {
        console.error(
          "Unable to update recently viewed products:",
          requestError
        );
      });
  }, [user, productId]);

  async function handleAddToCart() {
    try {
      setAdding(true);
      setCartMessage("");
      setCartError("");

      await addToCart(selectedProduct);

      setCartMessage("Product added to cart successfully!");
    } catch (requestError) {
      setCartError(
        requestError.response?.data?.message ||
        requestError.message ||
        "Unable to add product to cart."
      );
    } finally {
      setAdding(false);
    }
  }

  if (detailsStatus === "loading" || detailsStatus === "idle") {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        Loading product details...
      </div>
    );
  }

  if (detailsStatus === "failed" || !selectedProduct) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold">Product not found</h2>

        <p className="mt-2 text-slate-500">
          {error || "This product is unavailable."}
        </p>

        <Link
          to="/products"
          className="mt-5 inline-block rounded-lg bg-indigo-600 px-5 py-3 text-white"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  const product = selectedProduct;
  const outOfStock = product.stock <= 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to="/products"
        className="mb-8 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-800"
      >
        &larr; Back to Products
      </Link>

      <section className="grid gap-10 md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <ProductImage
            src={product.image}
            alt={product.name}
            className="h-80 w-full object-contain p-5 sm:h-[450px]"
          />
        </div>

        <div className="flex flex-col justify-center">
          <p className="mb-3 text-sm font-medium uppercase tracking-wide text-indigo-600">
            {product.category}
          </p>

          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-5 text-3xl font-bold text-indigo-600">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </p>

          <p className="mt-6 leading-7 text-slate-600">
            {product.description || "No product description available."}
          </p>

          <div className="mt-6">
            <span
              className={`inline-flex rounded-full px-4 py-2 text-sm font-medium ${
                outOfStock
                  ? "bg-red-100 text-red-700"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {outOfStock
                ? "Out of Stock"
                : `In Stock (${product.stock} available)`}
            </span>
          </div>

          {cartMessage && (
            <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {cartMessage}
            </p>
          )}

          {cartError && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {cartError}
            </p>
          )}

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={adding || outOfStock}
            className="mt-8 w-full rounded-xl bg-indigo-600 px-6 py-4 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {adding
              ? "Adding to Cart..."
              : outOfStock
                ? "Out of Stock"
                : "Add to Cart"}
          </button>

          {!user && (
            <p className="mt-3 text-sm text-slate-500">
              Please{" "}
              <Link
                to="/login"
                className="font-medium text-indigo-600 underline"
              >
                log in
              </Link>{" "}
              to add products to your cart.
            </p>
          )}
        </div>
      </section>

      <section className="mt-16">
        <ProductReviews productId={product._id} />
      </section>
    </main>
  );
}

export default ProductDetails;

