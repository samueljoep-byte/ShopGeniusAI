
import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { fetchProducts } from "../features/products/productSlice";
import ProductCard from "../components/ProductCard";
import ProductSkeleton from "../components/ProductSkeleton";

function Products() {
  const dispatch = useDispatch();

  const {
    items,
    pagination,
    status,
    error
  } = useSelector((state) => state.products);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const loadProducts = useCallback(
    (pageNumber = 1) => {
      dispatch(
        fetchProducts({
          search: search.trim() || undefined,
          category: category || undefined,
          minPrice: minPrice === "" ? undefined : minPrice,
          maxPrice: maxPrice === "" ? undefined : maxPrice,
          sort,
          page: pageNumber,
          limit: 8
        })
      );
    },
    [dispatch, search, category, minPrice, maxPrice, sort]
  );

  useEffect(() => {
    loadProducts(page);
  }, [loadProducts, page]);

  function handleFilterSubmit(event) {
    event.preventDefault();
    setPage(1);
    loadProducts(1);
  }

  function clearFilters() {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);

    dispatch(
      fetchProducts({
        page: 1,
        limit: 8,
        sort: "newest"
      })
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">
          Shop All Products
        </h1>

        <p className="mt-2 text-slate-500">
          Discover products from ShopGenius AI.
        </p>
      </div>

      <form
        onSubmit={handleFilterSubmit}
        className="mb-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3"
      >
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="rounded-lg border border-slate-300 px-4 py-3"
        />

        <input
          type="text"
          placeholder="Category (e.g. Electronics)"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="rounded-lg border border-slate-300 px-4 py-3"
        />

        <select
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="rounded-lg border border-slate-300 px-4 py-3"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating_desc">Highest Rated</option>
        </select>

        <input
          type="number"
          min="0"
          placeholder="Minimum price"
          value={minPrice}
          onChange={(event) => setMinPrice(event.target.value)}
          className="rounded-lg border border-slate-300 px-4 py-3"
        />

        <input
          type="number"
          min="0"
          placeholder="Maximum price"
          value={maxPrice}
          onChange={(event) => setMaxPrice(event.target.value)}
          className="rounded-lg border border-slate-300 px-4 py-3"
        />

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 rounded-lg bg-indigo-600 px-4 py-3 font-medium text-white hover:bg-indigo-700"
          >
            Apply Filters
          </button>

          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg border border-slate-300 px-4 py-3"
          >
            Clear
          </button>
        </div>
      </form>

      {status === "loading" && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <ProductSkeleton key={index} />
          ))}
        </div>
      )}

      {status === "failed" && (
        <div className="rounded-xl bg-red-50 p-6 text-center text-red-700">
          <p>{error || "Unable to load products."}</p>

          <button
            onClick={() => loadProducts(page)}
            className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-white"
          >
            Retry
          </button>
        </div>
      )}

      {status === "succeeded" && (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-500">
              {pagination.totalProducts} products found
            </p>

            <p className="text-sm text-slate-500">
              Page {pagination.currentPage} of {pagination.totalPages}
            </p>
          </div>

          {items.length === 0 ? (
            <div className="rounded-xl bg-white p-10 text-center">
              <h2 className="text-xl font-semibold">
                No products found
              </h2>

              <p className="mt-2 text-slate-500">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                />
              ))}
            </div>
          )}

          <div className="mt-10 flex items-center justify-center gap-4">
            <button
              disabled={!pagination.hasPreviousPage}
              onClick={() => setPage((previous) => previous - 1)}
              className="rounded-lg border px-5 py-2 disabled:opacity-40"
            >
              Previous
            </button>

            <span className="font-medium">
              {pagination.currentPage} / {pagination.totalPages}
            </span>

            <button
              disabled={!pagination.hasNextPage}
              onClick={() => setPage((previous) => previous + 1)}
              className="rounded-lg border px-5 py-2 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default Products;
