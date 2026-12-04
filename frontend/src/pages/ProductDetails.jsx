
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { getProducts } from "../services/productService";
import ProductImage from "../components/ProductImage";
import ProductReviews from "../components/ProductReviews";
import recentlyViewedService from "../services/recentlyViewedService";
import {
  fetchProductById,
  clearSelectedProduct,
} from "../features/products/productSlice";

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(price) || 0);
}

function ProductDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { user } = useAuth();

  const { selectedProduct, detailsStatus, error } = useSelector(
    (state) => state.products
  );

  const productId = selectedProduct?._id || selectedProduct?.id;

  useEffect(() => {
    dispatch(fetchProductById(id));

    return () => {
      dispatch(clearSelectedProduct());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (!user || !productId) return;

    recentlyViewedService.add(productId).catch((requestError) => {
      console.error(
        "Unable to update recently viewed products:",
        requestError
      );
    });
  }, [user, productId]);

  if (detailsStatus === "loading" || detailsStatus === "idle") {
    return (
      <main className="mx-auto max-w-7xl px-4 py-20">
        <div className="grid animate-pulse gap-10 md:grid-cols-2">
          <div className="h-80 rounded-2xl bg-slate-200 sm:h-[450px]" />
          <div className="space-y-5">
            <div className="h-5 w-1/3 rounded bg-slate-200" />
            <div className="h-10 w-3/4 rounded bg-slate-200" />
            <div className="h-8 w-1/3 rounded bg-slate-200" />
            <div className="h-24 rounded bg-slate-200" />
            <div className="h-12 w-1/2 rounded bg-slate-200" />
          </div>
        </div>
      </main>
    );
  }

  if (detailsStatus === "failed" || !selectedProduct) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-900">
          Product not found
        </h2>

        <p className="mt-2 text-slate-500">
          {error || "This product is unavailable."}
        </p>

        <Link
          to="/products"
          className="mt-5 inline-block rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          Back to Products
        </Link>
      </main>
    );
  }

  return (
    <ProductDetailsContent
      key={productId}
      product={selectedProduct}
      user={user}
    />
  );
}

function ProductDetailsContent({ product, user }) {
  const { addToCart } = useCart();

  const productId = product._id || product.id;

  const galleryImages = [
    product.image,
    ...(Array.isArray(product.images) ? product.images : []),
  ].filter(Boolean);

  const [selectedImage, setSelectedImage] = useState(
    galleryImages[0] || null
  );
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [cartMessage, setCartMessage] = useState("");
  const [cartError, setCartError] = useState("");
  const [relatedProducts, setRelatedProducts] = useState([]);

  const stock = Number(product.stock);
  const hasStock =
    product.stock !== undefined &&
    product.stock !== null &&
    Number.isFinite(stock);

  const outOfStock = hasStock && stock <= 0;

  const specifications =
    product.specifications || product.attributes || {};

  const specificationEntries =
    typeof specifications === "object" &&
    specifications !== null &&
    !Array.isArray(specifications)
      ? Object.entries(specifications).filter(([, value]) =>
          ["string", "number", "boolean"].includes(typeof value)
        )
      : [];

 
  useEffect(() => {
    if (!product.category || !productId) return;

    let cancelled = false;

    async function loadRelatedProducts() {
      try {
        const result = await getProducts({
          category: product.category,
          limit: 5,
          page: 1,
        });

        const products = Array.isArray(result?.data)
          ? result.data
          : [];

        if (!cancelled) {
          setRelatedProducts(
            products
              .filter(
                (item) =>
                  String(item._id || item.id) !== String(productId)
              )
              .slice(0, 4)
          );
        }
      } catch (requestError) {
        if (!cancelled) {
          console.error(
            "Unable to load related products:",
            requestError
          );
        }
      }
    }

    loadRelatedProducts();

    return () => {
      cancelled = true;
    };
  }, [product.category, productId]);

  async function handleAddToCart() {
    if (adding || outOfStock) return;

    setAdding(true);
    setCartMessage("");
    setCartError("");

    try {
      await addToCart(product, quantity);

      setCartMessage(
        `${quantity} item${quantity > 1 ? "s" : ""} added to your cart.`
      );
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

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav className="mb-8 text-sm text-slate-500">
          <Link to="/" className="hover:text-indigo-600">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link to="/products" className="hover:text-indigo-600">
            Products
          </Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-800">
            {product.name}
          </span>
        </nav>

        <section className="grid gap-10 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2 md:p-8">
          <div>
            <div className="flex h-80 items-center justify-center overflow-hidden rounded-2xl bg-slate-50 sm:h-[460px]">
              <ProductImage
                src={selectedImage}
                alt={product.name}
                className="h-full w-full object-contain p-6"
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {galleryImages.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={selectedImage === image}
                    className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-slate-50 transition ${
                      selectedImage === image
                        ? "border-indigo-600"
                        : "border-slate-200 hover:border-indigo-300"
                    }`}
                  >
                    <ProductImage
                      src={image}
                      alt={`${product.name} view ${index + 1}`}
                      className="h-full w-full object-contain p-2"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-wider text-indigo-600">
              {product.category || "General"}
            </p>

            <h1 className="text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-5 text-3xl font-extrabold text-indigo-700">
              {formatPrice(product.price)}
            </p>

            <div className="mt-6 border-t border-slate-100 pt-6">
              <h2 className="mb-2 font-semibold text-slate-900">
                Product Description
              </h2>

              <p className="leading-7 text-slate-600">
                {product.description ||
                  "No product description available."}
              </p>
            </div>

            <div className="mt-6">
              <span
                className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ${
                  outOfStock
                    ? "bg-rose-100 text-rose-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {outOfStock
                  ? "Out of Stock"
                  : hasStock
                    ? `${stock} units available`
                    : "Check availability"}
              </span>
            </div>

            <div className="mt-7">
              <label
                htmlFor="product-quantity"
                className="mb-3 block text-sm font-semibold text-slate-800"
              >
                Quantity
              </label>

              <div className="inline-flex items-center overflow-hidden rounded-xl border border-slate-300">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((current) => Math.max(1, current - 1))
                  }
                  disabled={quantity <= 1 || outOfStock}
                  aria-label="Decrease quantity"
                  className="h-12 w-12 text-xl font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  −
                </button>

                <input
                  id="product-quantity"
                  type="number"
                  min="1"
                  max={hasStock ? stock : 99}
                  value={quantity}
                  onChange={(event) => {
                    const value = Number(event.target.value);

                    if (!Number.isInteger(value) || value < 1) return;

                    setQuantity(
                      Math.min(value, hasStock ? stock : 99)
                    );
                  }}
                  className="h-12 w-16 border-x border-slate-300 text-center font-semibold outline-none"
                />

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((current) =>
                      Math.min(current + 1, hasStock ? stock : 99)
                    )
                  }
                  disabled={
                    outOfStock || (hasStock && quantity >= stock)
                  }
                  aria-label="Increase quantity"
                  className="h-12 w-12 text-xl font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>

            {cartMessage && (
              <p
                role="status"
                aria-live="polite"
                className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-700"
              >
                {cartMessage}
              </p>
            )}

            {cartError && (
              <p
                role="alert"
                className="mt-5 rounded-xl bg-rose-50 p-4 text-sm font-medium text-rose-700"
              >
                {cartError}
              </p>
            )}

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={adding || outOfStock}
              className="mt-7 w-full rounded-xl bg-indigo-600 px-6 py-4 font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {adding
                ? "Adding to Cart..."
                : outOfStock
                  ? "Out of Stock"
                  : "Add to Cart"}
            </button>

            {!user && (
              <p className="mt-4 text-sm text-slate-500">
                Please{" "}
                <Link
                  to="/login"
                  className="font-semibold text-indigo-600 underline"
                >
                  log in
                </Link>{" "}
                to add products to your cart.
              </p>
            )}
          </div>
        </section>

        {specificationEntries.length > 0 && (
          <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold text-slate-900">
              Product Specifications
            </h2>

            <div className="mt-6 divide-y divide-slate-100">
              {specificationEntries.map(([key, value]) => (
                <div
                  key={key}
                  className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-2"
                >
                  <p className="font-medium capitalize text-slate-500">
                    {key.replace(/([A-Z])/g, " $1")}
                  </p>

                  <p className="font-semibold text-slate-800">
                    {String(value)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {relatedProducts.length > 0 && (
          <section className="mt-14">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                  You may also like
                </p>

                <h2 className="mt-1 text-2xl font-bold text-slate-900">
                  Related Products
                </h2>
              </div>

              <Link
                to="/products"
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
              >
                View all products →
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {relatedProducts.map((item) => (
                <Link
                  key={item._id || item.id}
                  to={`/products/${item._id || item.id}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex h-40 items-center justify-center bg-slate-50">
                    <ProductImage
                      src={item.image || item.images?.[0]}
                      alt={item.name}
                      className="h-full w-full object-contain p-4 transition group-hover:scale-105"
                    />
                  </div>

                  <div className="p-4">
                    <h3 className="line-clamp-2 font-semibold text-slate-800">
                      {item.name}
                    </h3>

                    <p className="mt-2 font-bold text-indigo-700">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <ProductReviews productId={productId} />
        </section>
      </div>
    </main>
  );
}

export default ProductDetails;
