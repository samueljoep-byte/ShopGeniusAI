
import { useEffect, useState } from "react";
import { getAdminAnalytics } from "../services/adminAnalyticsService";

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

function StatCard({ title, value, description }) {
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>
      <h2 className="mt-2 text-2xl font-bold text-gray-900">
        {value}
      </h2>
      <p className="mt-1 text-xs text-gray-400">{description}</p>
    </div>
  );
}

export default function AdminAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const data = await getAdminAnalytics();
        setAnalytics(data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load analytics."
        );
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, []);

  if (loading) {
    return <div className="p-8">Loading analytics...</div>;
  }

  if (error) {
    return <div className="p-8 text-red-600">{error}</div>;
  }

  if (!analytics) return null;

  const { summary, monthlyOrders, orderStatuses } = analytics;

  const maxOrders = Math.max(
    ...monthlyOrders.map((item) => item.orders),
    1
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold text-gray-900">
          Admin Analytics
        </h1>
        <p className="mt-2 text-gray-500">
          Overview of your ShopGenius AI store.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Products"
            value={summary.totalProducts}
            description="Active products"
          />
          <StatCard
            title="Total Customers"
            value={summary.totalCustomers}
            description="Registered customers"
          />
          <StatCard
            title="Total Orders"
            value={summary.totalOrders}
            description="All order records"
          />
          <StatCard
            title="Cancelled Orders"
            value={summary.cancelledOrders}
            description="Orders cancelled"
          />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold">
              Total Order Value
            </h2>
            <p className="mt-3 text-3xl font-bold text-indigo-600">
              {currency(summary.totalOrderValue)}
            </p>
            <p className="mt-2 text-xs text-gray-500">
              Excludes cancelled orders. This is order value,
              not verified collected revenue.
            </p>
          </section>

          <section className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-bold">
              Order Status Breakdown
            </h2>

            <div className="space-y-4">
              {orderStatuses.map((item) => (
                <div key={item._id || "unknown"}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="capitalize">
                      {item._id || "Unknown"}
                    </span>
                    <span className="font-semibold">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{
                        width: `${
                          (item.count /
                            Math.max(summary.totalOrders, 1)) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}

              {orderStatuses.length === 0 && (
                <p className="text-sm text-gray-500">
                  No orders available yet.
                </p>
              )}
            </div>
          </section>
        </div>

        <section className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-lg font-bold">
            Monthly Order Trends
          </h2>

          {monthlyOrders.length === 0 ? (
            <p className="text-sm text-gray-500">
              No orders found in the last six months.
            </p>
          ) : (
            <div className="space-y-5">
              {monthlyOrders.map((item) => (
                <div key={item._id}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span>{item._id}</span>
                    <span className="font-semibold">
                      {item.orders} orders · {currency(item.orderValue)}
                    </span>
                  </div>

                  <div className="h-4 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{
                        width: `${
                          (item.orders / maxOrders) * 100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

