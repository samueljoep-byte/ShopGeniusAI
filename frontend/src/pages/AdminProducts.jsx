
import { useCallback, useEffect, useState } from "react";
import BulkProductImporter from "../components/BulkProductImporter";

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct
} from "../services/productService";

const initialForm = {
  name: "",
  description: "",
  price: "",
  category: "",
  brand: "",
  image: "",
  stock: "",
  rating: "0"
};

// Fetch product data without changing component state.
async function requestProducts() {
  const response = await getProducts({
    page: 1,
    limit: 100,
    sort: "newest"
  });

  return response.data || [];
}

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Reusable refresh function for user actions.
  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await requestProducts();
      setProducts(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load products"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial loading. No synchronous state updates inside the effect.
  useEffect(() => {
    let cancelled = false;

    async function fetchInitialProducts() {
      try {
        const data = await requestProducts();

        if (!cancelled) {
          setProducts(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load products"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchInitialProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const productData = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category.trim(),
        brand: form.brand.trim(),
        image: form.image.trim(),
        stock: Number(form.stock),
        rating: Number(form.rating)
      };

      if (editingId) {
        await updateProduct(editingId, productData);
        setSuccess("Product updated successfully");
      } else {
        await createProduct(productData);
        setSuccess("Product created successfully");
      }

      resetForm();
      await loadProducts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save product"
      );
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(product) {
    setEditingId(product._id);

    setForm({
      name: product.name || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      category: product.category || "",
      brand: product.brand || "",
      image: product.image || "",
      stock: String(product.stock ?? 0),
      rating: String(product.rating ?? 0)
    });

    setSuccess("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this product?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteProduct(id);

      setSuccess("Product deactivated successfully");
      await loadProducts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to deactivate product"
      );
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">
          Product Management
        </h1>

        <p className="mt-2 text-slate-500">
          Manage your ShopGenius AI product catalog.
        </p>

        <BulkProductImporter onComplete={loadProducts} />
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg bg-red-50 p-4 text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-5 rounded-lg bg-green-50 p-4 text-green-700"
        >
          {success}
        </div>
      )}

      {/* PRODUCT FORM */}
      <form
        onSubmit={handleSubmit}
        className="mb-10 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="text-xl font-bold">
          {editingId ? "Edit Product" : "Add New Product"}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Product name"
            required
            minLength={2}
            maxLength={120}
            className="rounded-lg border p-3"
          />

          <input
            name="category"
            value={form.category}
            onChange={handleChange}
            placeholder="Category"
            required
            className="rounded-lg border p-3"
          />

          <input
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
            placeholder="Price"
            min="0"
            step="0.01"
            required
            className="rounded-lg border p-3"
          />

          <input
            name="brand"
            value={form.brand}
            onChange={handleChange}
            placeholder="Brand"
            className="rounded-lg border p-3"
          />

          <input
            name="stock"
            type="number"
            value={form.stock}
            onChange={handleChange}
            placeholder="Stock quantity"
            min="0"
            step="1"
            required
            className="rounded-lg border p-3"
          />

          <input
            name="rating"
            type="number"
            value={form.rating}
            onChange={handleChange}
            placeholder="Rating (0 to 5)"
            min="0"
            max="5"
            step="0.1"
            className="rounded-lg border p-3"
          />

          <input
            name="image"
            type="url"
            value={form.image}
            onChange={handleChange}
            placeholder="Image URL (optional)"
            className="rounded-lg border p-3 sm:col-span-2"
          />
        </div>

        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Product description"
          required
          minLength={5}
          maxLength={2000}
          rows={4}
          className="w-full rounded-lg border p-3"
        />

        <div className="flex flex-wrap gap-3">
          <button
            disabled={saving}
            type="submit"
            className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Product"
                : "Create Product"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border px-6 py-3"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {/* PRODUCT TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
          <h2 className="text-xl font-bold">
            Existing Products ({products.length})
          </h2>

          <button
            type="button"
            onClick={loadProducts}
            disabled={loading}
            className="rounded-lg border px-4 py-2 text-sm hover:bg-slate-50 disabled:opacity-50"
          >
            Refresh Products
          </button>
        </div>

        {loading ? (
          <p className="p-8 text-center">
            Loading products...
          </p>
        ) : products.length === 0 ? (
          <p className="p-8 text-center text-slate-500">
            No products available.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {products.map((product) => (
                  <tr key={product._id}>
                    <td className="p-4 font-medium">
                      {product.name}
                    </td>

                    <td className="p-4">
                      {product.category}
                    </td>

                    <td className="p-4">
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </td>

                    <td className="p-4">
                      {product.stock}
                    </td>

                    <td className="p-4">
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => handleEdit(product)}
                          className="font-medium text-indigo-600"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(product._id)}
                          className="font-medium text-red-600"
                        >
                          Deactivate
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminProducts;

