
import { Fragment } from "react";
import { Link } from "react-router-dom";
import ProductImage from "../components/ProductImage";
import { useCompare } from "../context/useCompare";

const formatPrice = (value) =>
  value == null || value === ""
    ? "—"
    : `₹${Number(value).toLocaleString("en-IN")}`;

const labelize = (value) =>
  String(value)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/^./, (letter) => letter.toUpperCase());

function getSpecs(product) {
  const raw = product.specifications || product.specs || {};

  if (raw instanceof Map) {
    return Object.fromEntries(raw.entries());
  }

  return typeof raw === "object" && raw !== null ? raw : {};
}

export default function ComparePage() {
  const { compareItems, removeFromCompare, clearCompare } =
    useCompare();

  if (!compareItems.length) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-20 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 text-4xl">
          ⚖️
        </div>

        <h1 className="mt-5 text-3xl font-extrabold text-slate-900">
          Compare products
        </h1>

        <p className="mt-3 text-slate-500">
          Select up to four products to see their key differences side by side.
        </p>

        <Link
          to="/products"
          className="mt-7 inline-flex rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          Explore products
        </Link>
      </main>
    );
  }

  const allSpecKeys = [
    ...new Set(
      compareItems.flatMap((product) =>
        Object.keys(getSpecs(product)).filter(
          (key) => key !== "source"
        )
      )
    ),
  ];

  const rows = [
    {
      group: "Store details",
      items: [
        ["Brand", (product) => product.brand],
        ["Category", (product) => product.category],
        ["Price", (product) => formatPrice(product.price)],
        [
          "Customer rating",
          (product) =>
            product.rating
              ? `★ ${product.rating} / 5`
              : "Not rated yet",
        ],
        [
          "Availability",
          (product) =>
            Number(product.stock) > 0
              ? `In stock · ${product.stock} units`
              : "Out of stock",
        ],
      ],
    },
    {
      group: "Technical specifications",
      items: allSpecKeys.map((key) => [
        labelize(key),
        (product) => getSpecs(product)[key],
      ]),
    },
    {
      group: "About this product",
      items: [
        ["Description", (product) => product.description],
      ],
    },
  ];

  const prices = compareItems
    .map((product) => Number(product.price))
    .filter((price) => Number.isFinite(price) && price > 0);

  const bestPrice = prices.length ? Math.min(...prices) : null;

  return (
    <main className="mx-auto max-w-[1500px] px-3 py-8 pb-28 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-indigo-600">
            ShopGenius AI · Smart buying guide
          </p>

          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            Compare products
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            See specifications, price and availability together.
            Differences are highlighted automatically.
          </p>
        </div>

        <div className="flex gap-2">
          <Link
            to="/products"
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            ＋ Add products
          </Link>

          <button
            type="button"
            onClick={clearCompare}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"
          >
            Clear all
          </button>
        </div>
      </div>

      <div className="mt-7 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_18px_60px_-35px_rgba(15,23,42,0.35)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="align-top">
                <th className="sticky left-0 z-20 w-48 border-b border-slate-200 bg-slate-50 p-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Product overview
                </th>

                {compareItems.map((product) => {
                  const id = product._id || product.id;

                  return (
                    <th
                      key={id}
                      className="min-w-56 border-b border-l border-slate-200 bg-white p-4 align-top"
                    >
                      <div className="flex h-48 items-center justify-center rounded-2xl bg-gradient-to-b from-slate-50 to-white p-4">
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          category={product.category}
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <p className="mt-4 min-h-12 text-sm font-bold leading-5 text-slate-900">
                        {product.name}
                      </p>

                      <p className="mt-2 text-2xl font-black tracking-tight text-slate-950">
                        {formatPrice(product.price)}
                      </p>

                      {bestPrice !== null &&
                        Number(product.price) === bestPrice && (
                          <span className="mt-2 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                            Lowest listed price
                          </span>
                        )}

                      <div className="mt-4 flex flex-wrap gap-2">
                        <Link
                          to={`/products/${id}`}
                          className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                        >
                          View details
                        </Link>

                        <button
                          type="button"
                          onClick={() => removeFromCompare(id)}
                          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-rose-300 hover:text-rose-600"
                        >
                          Remove
                        </button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {rows.map((group) => (
                <Fragment key={group.group}>
                  <tr>
                    <th
                      colSpan={compareItems.length + 1}
                      className="bg-slate-100/80 px-4 py-3 text-xs font-extrabold uppercase tracking-[0.16em] text-slate-600"
                    >
                      {group.group}
                    </th>
                  </tr>

                  {group.items.map(([label, getValue]) => {
                    const values = compareItems.map((product) =>
                      String(getValue(product) ?? "—")
                    );

                    const hasDifference =
                      new Set(values).size > 1;

                    return (
                      <tr
                        key={`${group.group}-${label}`}
                        className="border-t border-slate-100"
                      >
                        <th className="sticky left-0 z-10 border-r border-slate-100 bg-white p-4 text-xs font-semibold text-slate-500">
                          {label}
                        </th>

                        {compareItems.map((product, index) => (
                          <td
                            key={product._id || product.id}
                            className={`max-w-sm border-l border-slate-100 p-4 text-sm leading-6 ${
                              hasDifference && values[index] !== "—"
                                ? "bg-amber-50/60 font-medium text-slate-900"
                                : "text-slate-600"
                            }`}
                          >
                            {values[index] === "—" ? (
                              <span className="text-slate-300">
                                Not provided
                              </span>
                            ) : (
                              values[index]
                            )}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
        <p>
          Amber cells indicate values that differ between the selected products.
        </p>

        <p>
          Specifications are shown only when supplied by the product record;
          check the manufacturer source before purchase.
        </p>
      </div>
    </main>
  );
}
