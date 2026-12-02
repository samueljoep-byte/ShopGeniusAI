import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import ProductImage from "../components/ProductImage";
import ProductReviews from "../components/ProductReviews";
import recentlyViewedService from "../services/recentlyViewedService";
import {
  fetchProductById,
  clearSelectedProduct
} from "../features/products/productSlice";

function ProductDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { selectedProduct, detailsStatus, error } =
    useSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchProductById(id));

    return () => {
      dispatch(clearSelectedProduct());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (user && selectedProduct?._id) {
      recentlyViewedService.add(selectedProduct._id).catch(() => {
        // Browsing should continue even if history tracking is unavailable.
      });
    }
  }, [user, selectedProduct?._id]);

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
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to="/products"
        className="mb-8 inline-block text-sm font-medium text-indigo-600"
      >
        ← Back to Products
      </Link>

      <div className="grid gap-10 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-2 md:p-10">
        <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
          <ProductImage
            src={product.image}
            alt={product.name}
            className="h-full max-h-[500px] w-full object-contain"
          />
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            {product.category}
          </p>
          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            {product.name}
          </h1>
          <p className="mt-3 text-2xl font-bold text-indigo-600">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
            <span>★ {product.rating ?? 0} / 5</span>
            <span>Brand: {product.brand || "Generic"}</span>
          </div>
          <div className="my-6 border-t border-slate-200" />
          <h2 className="font-semibold text-slate-900">Product Description</h2>
          <p className="mt-2 leading-7 text-slate-600">{product.description}</p>
          <p className={`mt-5 font-medium ${outOfStock ? "text-red-600" : "text-green-600"}`}>
            {outOfStock ? "Out of Stock" : `${product.stock} units available`}
          </p>
          <button
            disabled={outOfStock}
            onClick={() => addToCart(product)}
            className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {outOfStock ? "Out of Stock" : "Add to Cart"}
          </button>
        </div>
      </div>

      <section className="mt-12">
        <ProductReviews productId={product._id} />
      </section>
    </div>
  );
}

export default ProductDetails;
