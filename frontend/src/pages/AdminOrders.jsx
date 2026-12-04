
import { useCallback, useEffect, useState } from "react";
import adminOrderService from "../services/adminOrderService.js";

const statuses = [
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

// Keep API fetching separate from React state updates.
async function requestOrders(filter) {
  const params = filter === "all" ? {} : { status: filter };
  const response = await adminOrderService.getAllOrders(params);

  return response.data || [];
}

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);

  // Used by manual refresh and after a successful status update.
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await requestOrders(filter);
      setOrders(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load orders."
      );
    } finally {
      setLoading(false);
    }
  }, [filter]);

  // Automatically load orders when the filter changes.
  useEffect(() => {
    let cancelled = false;

    async function loadOrders() {
      try {
        setError("");

        const data = await requestOrders(filter);

        if (!cancelled) {
          setOrders(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Failed to load orders."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, [filter]);

  const handleFilterChange = (value) => {
    setLoading(true);
    setFilter(value);
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      setError("");

      await adminOrderService.updateOrderStatus(
        orderId,
        newStatus
      );

      await fetchOrders();

      window.alert("Order status updated successfully!");
    } catch (err) {
      window.alert(
        err.response?.data?.message ||
          "Unable to update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatPrice = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const statusColor = (status) => {
    const colors = {
      placed: "bg-blue-100 text-blue-700",
      confirmed: "bg-indigo-100 text-indigo-700",
      processing: "bg-yellow-100 text-yellow-700",
      shipped: "bg-purple-100 text-purple-700",
      delivered: "bg-green-100 text-green-700",
      cancelled: "bg-red-100 text-red-700",
    };

    return colors[status] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Order Management
          </h1>

          <p className="mt-2 text-gray-500">
            View and manage customer orders.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">
              Total orders displayed
            </p>

            <p className="text-2xl font-bold">
              {orders.length}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchOrders}
              disabled={loading}
              className="rounded-lg border bg-white px-4 py-2 disabled:opacity-50"
            >
              Refresh
            </button>

            <select
              value={filter}
              onChange={(event) =>
                handleFilterChange(event.target.value)
              }
              className="rounded-lg border border-gray-300 bg-white px-4 py-2"
              aria-label="Filter orders by status"
            >
              <option value="all">All Orders</option>
              <option value="placed">Placed</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg bg-red-100 p-4 text-red-700"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            Loading customer orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-semibold">
              No orders found
            </h2>

            <p className="mt-2 text-gray-500">
              Customer orders will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Update</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-t border-gray-100"
                  >
                    <td className="p-4 font-medium">
                      #{order._id.slice(-8)}
                    </td>

                    <td className="p-4">
                      <div className="font-medium">
                        {order.user?.name || "Customer"}
                      </div>

                      <div className="text-xs text-gray-500">
                        {order.user?.email || ""}
                      </div>
                    </td>

                    <td className="p-4 font-semibold">
                      {formatPrice(order.total)}
                    </td>

                    <td className="p-4">
                      <div>
                        {order.paymentMethod?.toUpperCase() || "—"}
                      </div>

                      <div className="text-xs text-gray-500">
                        {order.paymentStatus || "—"}
                      </div>
                    </td>

                    <td className="p-4">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor(order.orderStatus)}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>

                    <td className="p-4">
                      {["delivered", "cancelled"].includes(
                        order.orderStatus
                      ) ? (
                        <span className="text-gray-400">
                          Completed
                        </span>
                      ) : (
                        <select
                          value=""
                          disabled={updatingId === order._id}
                          onChange={(event) =>
                            handleStatusChange(
                              order._id,
                              event.target.value
                            )
                          }
                          className="rounded-lg border border-gray-300 p-2"
                          aria-label={`Change status for order ${order._id}`}
                        >
                          <option value="">
                            {updatingId === order._id
                              ? "Updating..."
                              : "Change status"}
                          </option>

                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      )}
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

export default AdminOrders;

