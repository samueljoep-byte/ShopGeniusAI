import RecentlyViewed from "../components/RecentlyViewed";
import { Link } from "react-router-dom";
import RecommendedProducts from "../components/RecommendedProducts";

const features = [
  {
    icon: "✦",
    title: "Smart Discovery",
    description:
      "Explore products and discover recommendations that make shopping easier.",
  },
  {
    icon: "🔒",
    title: "Secure Shopping",
    description:
      "Shop with confidence through a secure and reliable shopping experience.",
  },
  {
    icon: "⚡",
    title: "Effortless Experience",
    description:
      "Find products, compare choices and manage your shopping with ease.",
  },
];

const highlights = [
  { value: "Discover", label: "Explore products" },
  { value: "Compare", label: "Make better choices" },
  { value: "Shop", label: "Checkout with confidence" },
];

function Home() {
  return (
    <main className="overflow-hidden bg-white">
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-slate-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-violet-600/30 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-48 -left-32 h-96 w-96 rounded-full bg-indigo-600/30 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-2 lg:gap-20">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-300/30 bg-indigo-400/10 px-4 py-2 text-xs font-bold tracking-[0.18em] text-indigo-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              THE SMARTER WAY TO SHOP
            </span>

            <h1 className="mt-7 text-5xl font-black leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Discover better.
              <span className="mt-2 block bg-gradient-to-r from-indigo-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
                Shop smarter.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
              Your next great find is just around the corner.
              Explore products, compare your favourites and enjoy
              a smarter shopping experience with ShopGenius AI.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-white px-7 py-4 font-bold text-slate-950 shadow-xl transition hover:-translate-y-1 hover:bg-indigo-50 focus:outline-none focus:ring-4 focus:ring-indigo-300/50"
              >
                Explore products
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                to="/compare"
                className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-7 py-4 font-semibold text-white transition hover:bg-white/10 focus:outline-none focus:ring-4 focus:ring-white/30"
              >
                Compare products
              </Link>
            </div>

            <div className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-7">
              {highlights.map((item) => (
                <div key={item.value}>
                  <p className="text-sm font-bold text-white sm:text-base">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Shopping experience visual */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-indigo-500/30 to-fuchsia-500/20 blur-2xl" />

            <div className="relative rounded-[2rem] border border-white/15 bg-white/10 p-4 shadow-2xl backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-indigo-200">
                    ShopGenius AI
                  </p>
                  <h2 className="mt-1 text-xl font-bold">
                    Your shopping space
                  </h2>
                </div>

                <span className="rounded-full bg-emerald-400/15 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                  Explore
                </span>
              </div>

              <div className="mt-5 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-700 p-6 sm:p-8">
                <div className="text-5xl" aria-hidden="true">
                  ✨
                </div>
                <p className="mt-5 text-sm font-medium text-indigo-100">
                  A smarter way to discover
                </p>
                <h3 className="mt-2 text-2xl font-extrabold leading-tight sm:text-3xl">
                  Find what you love.
                  <br />
                  Choose with confidence.
                </h3>
                <Link
                  to="/products"
                  className="mt-6 inline-flex rounded-lg bg-white px-5 py-3 text-sm font-bold text-indigo-800 transition hover:bg-indigo-50"
                >
                  Start exploring →
                </Link>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <span className="text-2xl" aria-hidden="true">♡</span>
                  <p className="mt-2 font-semibold">Your favourites</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Save products you love
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <span className="text-2xl" aria-hidden="true">⚖</span>
                  <p className="mt-2 font-semibold">Smart comparison</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Compare before buying
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <RecentlyViewed />

      {/* Benefits */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
            Why ShopGenius AI
          </span>

          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Shopping made more intelligent.
          </h2>

          <p className="mt-4 leading-7 text-slate-500">
            Everything you need to discover products and make
            informed shopping decisions in one place.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="group rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-2xl text-indigo-700 transition group-hover:bg-indigo-600 group-hover:text-white">
                {feature.icon}
              </div>

              <h3 className="mt-6 text-xl font-bold text-slate-900">
                {feature.title}
              </h3>

              <p className="mt-3 leading-7 text-slate-500">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Existing recommendations */}
      <section className="border-t border-slate-100 bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
                Handpicked for discovery
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950">
                Recommended for you
              </h2>
              <p className="mt-2 text-slate-500">
                Explore products selected from the ShopGenius catalogue.
              </p>
            </div>

            <Link
              to="/products"
              className="font-semibold text-indigo-700 transition hover:text-indigo-900"
            >
              View all products →
            </Link>
          </div>

          <RecommendedProducts />
        </div>
      </section>
    </main>
  );
}

export default Home;
