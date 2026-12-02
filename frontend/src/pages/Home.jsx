import RecommendedProducts from "../components/RecommendedProducts";
import RecentlyViewed from "../components/RecentlyViewed";
import { Link } from "react-router-dom";

function Home() {
  return (
    <main>

      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-950 via-indigo-800 to-violet-700 text-white">

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2">

          <div>
            <span className="inline-block rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold">
              AI-POWERED SHOPPING
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight sm:text-6xl">
              Discover Better.
              <span className="block text-indigo-300">
                Shop Smarter.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-indigo-100">
              Discover products, explore smart recommendations
              and experience a new way of online shopping.
            </p>
            <RecommendedProducts />
            <Link
              to="/products"
              className="mt-8 inline-block rounded-xl bg-white px-7 py-4 font-bold text-indigo-900 shadow-lg transition hover:-translate-y-1 hover:bg-indigo-50"
            >
              Explore Products →
            </Link>
          </div>

          <div className="rounded-3xl border border-white/20 bg-white/10 p-8 shadow-2xl backdrop-blur">
            <div className="rounded-2xl bg-white p-8 text-center text-slate-900">

              <div className="text-6xl">🛍️</div>

              <h2 className="mt-5 text-2xl font-extrabold">
                Your Smart Shopping Assistant
              </h2>

              <p className="mt-3 text-slate-500">
                Personalized shopping experiences
                powered by AI.
              </p>

              <div className="mt-6 rounded-xl bg-indigo-50 p-4 text-sm font-semibold text-indigo-700">
                Discover products selected around your interests
              </div>

            </div>
          </div>

        </div>
      </section>

      <RecentlyViewed />

      {/* Features */}
      <section className="mx-auto max-w-7xl px-6 py-20">

        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-slate-900">
            Why Shop With Us?
          </h2>

          <p className="mt-3 text-slate-500">
            A smarter and simpler shopping experience.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">

          {[
            {
              icon: "🤖",
              title: "AI Recommendations",
              description: "Discover products based on your interests."
            },
            {
              icon: "🔒",
              title: "Secure Shopping",
              description: "A reliable shopping experience with security in mind."
            },
            {
              icon: "⚡",
              title: "Easy Experience",
              description: "Explore products with simple navigation."
            }
          ].map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="text-4xl">{feature.icon}</div>

              <h3 className="mt-5 text-xl font-bold">
                {feature.title}
              </h3>

              <p className="mt-3 leading-7 text-slate-500">
                {feature.description}
              </p>
            </div>
          ))}

        </div>
      </section>

    </main>
  );
}

export default Home;
