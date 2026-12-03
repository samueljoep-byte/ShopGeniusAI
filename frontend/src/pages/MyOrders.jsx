
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyOrders } from "../services/orderService";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(amount || 0));

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

const getStatusStyle = (status) => {
  const normalized = String(status || "pending").toLowerCase();

  const styles = {
    delivered: "bg-green-100 text-green-700",
    shipped: "bg-blue-100 text-blue-700",
    processing: "bg-indigo-100 text-indigo-700",
    confirmed: "bg-purple-100 text-purple-700",
    cancelled: "bg-red-100 text-red-700",
    pending: "bg-amber-100 text-amber-700"
  };

  return styles[normalized] || "bg-gray-100 text-gray-700";
};

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyOrders();

      const orderData =
        response?.data?.data ||
        response?.data ||
        response;

      const normalizedOrders = Array.isArray(orderData)
        ? orderData
        : orderData?.orders || [];

      setOrders(normalizedOrders);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

useEffect(() => {
  let cancelled = false;

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyOrders();

      const orderData =
        response?.data?.data ||
        response?.data ||
        response;

      const normalizedOrders = Array.isArray(orderData)
        ? orderData
        : orderData?.orders || [];

      if (!cancelled) {
        setOrders(normalizedOrders);
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err.response?.data?.message ||
            "Unable to load your orders. Please try again."
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  loadOrders();

  return () => {
    cancelled = true;
  };
}, []);

  const filteredOrders =
    filter === "all"
      ? orders
      : orders.filter(
          (order) =>
            String(order.orderStatus || "pending").toLowerCase() ===
            filter
        );

  const filters = [
    { label: "All Orders", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Processing", value: "processing" },
    { label: "Shipped", value: "shipped" },
    { label: "Delivered", value: "delivered" },
    { label: "Cancelled", value: "cancelled" }
  ];

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 h-10 w-56 animate-pulse rounded-lg bg-gray-200" />
          <div className="space-y-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-44 animate-pulse rounded-2xl bg-white shadow-sm"
              />
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Page heading */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-indigo-600">
              Your shopping activity
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              My Orders
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              View and track all your purchases in one place.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchOrders}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600"
          >
            Refresh Orders
          </button>
        </div>

        {/* Order summary */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Orders</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {orders.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Delivered</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {
                orders.filter(
                  (order) => order.orderStatus === "delivered"
                ).length
              }
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Active Orders</p>
            <p className="mt-2 text-3xl font-bold text-indigo-600">
              {
                orders.filter((order) =>
                  ["pending", "confirmed", "processing", "shipped"].includes(
                    String(order.orderStatus || "pending").toLowerCase()
                  )
                ).length
              }
            </p>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={fetchOrders}
              className="font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                filter === item.value
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Orders */}
        {!error && orders.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-3xl">
              🛍️
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              No orders yet
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Your purchases will appear here after you place an order.
            </p>
            <Link
              to="/products"
              className="mt-6 inline-flex rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
            >
              Explore Products
            </Link>
          </div>
        ) : !error && filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              No matching orders
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Try selecting a different order status.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredOrders.map((order) => {
              const items = order.items || order.orderItems || [];
              const itemCount = items.reduce(
                (total, item) =>
                  total + Number(item.quantity || 0),
                0
              );

              return (
                <article
                  key={order._id}
                  className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                        Order ID
                      </p>
                      <p className="mt-1 break-all text-sm font-bold text-slate-800">
                        {order._id}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${getStatusStyle(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus || "Pending"}
                    </span>
                  </div>

                  <div className="grid gap-5 p-5 sm:grid-cols-2 sm:px-6">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                        Order Date
                      </p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {formatDate(order.createdAt)}
                      </p>

                      <p className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-400">
                        Products
                      </p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {itemCount} item{itemCount === 1 ? "" : "s"}
                      </p>

                      <p className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-400">
                        Payment
                      </p>
                      <p className="mt-1 font-semibold capitalize text-slate-800">
                        {order.paymentMethod || "Not available"}
                        {" · "}
                        {order.paymentStatus || "Pending"}
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                        Total Amount
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-slate-900">
                        {formatCurrency(
                          order.totalAmount ?? order.total
                        )}
                      </p>

                      <p className="mt-3 text-sm text-slate-500">
                        {items
                          .slice(0, 2)
                          .map(
                            (item) =>
                              item.name ||
                              item.product?.name ||
                              "Product"
                          )
                          .join(", ")}
                        {items.length > 2 ? ` +${items.length - 2} more` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
                    <p className="text-xs text-slate-500">
                      {order.shippingAddress?.city
                        ? `Delivering to ${order.shippingAddress.city}`
                        : "Delivery details available in order details"}
                    </p>

                    <Link
                      to={`/orders/${order._id}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                      View Details
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

export default MyOrders;
