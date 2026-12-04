
import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { fetchProducts } from "../features/products/productSlice";
import ProductCard from "../components/ProductCard";
import ProductSkeleton from "../components/ProductSkeleton";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

function Products() {
  const dispatch = useDispatch();

  const { items, pagination, status, error } = useSelector(
    (state) => state.products
  );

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
          category: category.trim() || undefined,
          minPrice: minPrice === "" ? undefined : minPrice,
          maxPrice: maxPrice === "" ? undefined : maxPrice,
          sort,
          page: pageNumber,
          limit: 8,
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

    if (
      minPrice !== "" &&
      maxPrice !== "" &&
      Number(minPrice) > Number(maxPrice)
    ) {
      return;
    }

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
        sort: "newest",
      })
    );
  }

  const hasActiveFilters =
    search.trim() ||
    category.trim() ||
    minPrice !== "" ||
    maxPrice !== "" ||
    sort !== "newest";

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Page heading */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
              The ShopGenius collection
            </span>

            <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
              Find your next
              <span className="text-indigo-600"> favourite.</span>
            </h1>

            <p className="mt-4 text-base leading-7 text-slate-500">
              Explore our collection, discover products and
              compare your choices before making a purchase.
            </p>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-bold text-slate-900">
                Discover
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Explore the catalogue
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-bold text-slate-900">
                Compare
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Evaluate your choices
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-bold text-slate-900">
                Choose confidently
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Find the right product
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Catalogue */}
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
        <div className="grid items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* Filters */}
          <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-950">
                Filters
              </h2>

              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Reset all
              </button>
            </div>

            <form onSubmit={handleFilterSubmit} className="mt-6 space-y-6">
              <div>
                <label
                  htmlFor="product-search"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  Search products
                </label>

                <input
                  id="product-search"
                  type="search"
                  placeholder="What are you looking for?"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="product-category"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  Category
                </label>

                <input
                  id="product-category"
                  type="text"
                  placeholder="Enter category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <h3 className="mb-3 text-sm font-semibold text-slate-800">
                  Price range
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label
                      htmlFor="minimum-price"
                      className="mb-1 block text-xs text-slate-500"
                    >
                      Minimum
                    </label>

                    <input
                      id="minimum-price"
                      type="number"
                      min="0"
                      placeholder="₹ Min"
                      value={minPrice}
                      onChange={(event) => setMinPrice(event.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="maximum-price"
                      className="mb-1 block text-xs text-slate-500"
                    >
                      Maximum
                    </label>

                    <input
                      id="maximum-price"
                      type="number"
                      min="0"
                      placeholder="₹ Max"
                      value={maxPrice}
                      onChange={(event) => setMaxPrice(event.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                {minPrice !== "" &&
                  maxPrice !== "" &&
                  Number(minPrice) > Number(maxPrice) && (
                    <p className="mt-2 text-xs text-red-600" role="alert">
                      Minimum price cannot exceed maximum price.
                    </p>
                  )}
              </div>

              <div>
                <label
                  htmlFor="product-sort"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  Sort products
                </label>

                <select
                  id="product-sort"
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  className={inputClass}
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating_desc">Highest Rated</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={
                  minPrice !== "" &&
                  maxPrice !== "" &&
                  Number(minPrice) > Number(maxPrice)
                }
                className="w-full rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Apply filters
              </button>
            </form>
          </aside>

          {/* Products */}
          <div className="min-w-0">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-950">
                  Explore products
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {status === "succeeded"
                    ? `${pagination.totalProducts ?? items.length} products found`
                    : "Discover our collection"}
                </p>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700"
                >
                  Clear filters ✕
                </button>
              )}
            </div>

            {status === "loading" && (
              <div
                className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
                aria-label="Loading products"
                aria-busy="true"
              >
                {Array.from({ length: 8 }).map((_, index) => (
                  <ProductSkeleton key={index} />
                ))}
              </div>
            )}

            {status === "failed" && (
              <div
                className="rounded-2xl border border-red-100 bg-white p-10 text-center shadow-sm"
                role="alert"
              >
                <div className="text-4xl" aria-hidden="true">
                  !
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-900">
                 We couldn&apos;t load the products
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {error || "Something went wrong. Please try again."}
                </p>

                <button
                  type="button"
                  onClick={() => loadProducts(page)}
                  className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
                >
                  Try again
                </button>
              </div>
            )}

            {status === "succeeded" && (
              <>
                {items.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                    <div className="text-5xl" aria-hidden="true">
                      ◯
                    </div>

                    <h3 className="mt-5 text-xl font-bold text-slate-900">
                      No products found
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      Try another search term or adjust your filters.
                    </p>

                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                    >
                      Show all products
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {items.map((product) => (
                      <ProductCard
                        key={product._id || product.id}
                        product={product}
                      />
                    ))}
                  </div>
                )}

                {items.length > 0 && (
                  <nav
                    className="mt-12 flex flex-wrap items-center justify-center gap-4"
                    aria-label="Product pagination"
                  >
                    <button
                      type="button"
                      disabled={!pagination.hasPreviousPage}
                      onClick={() =>
                        setPage((previous) => Math.max(1, previous - 1))
                      }
                      className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ← Previous
                    </button>

                    <span className="text-sm font-semibold tabular-nums text-slate-600">
                      Page {pagination.currentPage} of {pagination.totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={!pagination.hasNextPage}
                      onClick={() => setPage((previous) => previous + 1)}
                      className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next →
                    </button>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default Products;
