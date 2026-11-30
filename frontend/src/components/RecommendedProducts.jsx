import ProductImage from "./ProductImage";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import recommendationService from "../services/recommendationService";

function RecommendedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRecommendations = async () => {
      try {
        const result =
          await recommendationService.getRecommendations();

        setProducts(result.data.recommendations || []);
      } catch (err) {
        setError("Unable to load recommendations.");
      } finally {
        setLoading(false);
      }
    };

    loadRecommendations();
  }, []);

  if (loading) {
    return <p className="p-5">Finding products for you...</p>;
  }

  if (error) {
    return <p className="p-5 text-gray-500">{error}</p>;
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-10">
      <h2 className="mb-6 text-2xl font-bold">
        Recommended For You
      </h2>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <Link
            key={product._id}
            to={`/products/${product._id}`}
            className="overflow-hidden rounded-xl border p-4 transition hover:shadow-lg"
          >
            <ProductImage
  src={product.image}
  alt={product.name}
  className="h-48 w-full rounded-lg object-cover"
/>

            <h3 className="mt-3 font-semibold">
              {product.name}
            </h3>

            <p className="mt-2 font-bold">
              ₹{product.price}
            </p>

            <p className="mt-1 text-sm text-gray-500">
              ⭐ {product.rating || 0}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default RecommendedProducts;
