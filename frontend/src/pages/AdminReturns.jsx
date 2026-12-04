
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import {
  updateReturnRequest,
  updateRefundStatus,
} from "../services/returnService";

// Fetch and filter return requests without updating React state.
async function requestReturns() {
  const response = await api.get("/admin/orders");
  const allOrders = response.data.data || [];

  return allOrders.filter(
    (order) =>
      order.returnStatus &&
      order.returnStatus !== "not_requested"
  );
}

const AdminReturns = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Reusable refresh function for actions.
  const loadReturns = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await requestReturns();
      setOrders(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load return requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load with protection against updates after unmount.
  useEffect(() => {
    let cancelled = false;

    async function fetchReturns() {
      try {
        const data = await requestReturns();

        if (!cancelled) {
          setOrders(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load return requests."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchReturns();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleReturnAction = async (orderId, action) => {
    try {
      setUpdatingId(orderId);
      setError("");

      await updateReturnRequest(orderId, action);
      await loadReturns();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update return request."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRefund = async (orderId) => {
    const refundId = window.prompt(
      "Enter the Razorpay refund ID after issuing the refund in Razorpay Test Mode:"
    );

    if (!refundId?.trim()) return;

    try {
      setUpdatingId(orderId);
      setError("");

      await updateRefundStatus(
        orderId,
        "processed",
        refundId.trim()
      );

      await loadReturns();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update refund status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatPrice = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

  if (loading) {
    return (
      <p className="p-6 text-center">
        Loading returns...
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">
          Return & Refund Management
        </h1>

        <button
          type="button"
          onClick={loadReturns}
          disabled={loading || updatingId !== null}
          className="rounded-lg border px-4 py-2 hover:bg-gray-50 disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded bg-red-100 p-3 text-red-700"
        >
          {error}
        </p>
      )}

      {orders.length === 0 ? (
        <p>No return requests found.</p>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const isUpdating = updatingId === order._id;

            return (
              <div
                key={order._id}
                className="rounded-xl border p-5 shadow-sm"
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <h2 className="font-bold">
                      Order #{order._id}
                    </h2>

                    <p className="text-sm text-gray-500">
                      {order.shippingAddress?.fullName || "Customer"}
                    </p>
                  </div>

                  <span className="rounded bg-blue-100 px-3 py-1 text-blue-700">
                    {order.returnStatus}
                  </span>
                </div>

                <p className="mt-3">
                  <strong>Reason:</strong>{" "}
                  {order.returnReason || "Not provided"}
                </p>

                <p>
                  <strong>Total:</strong>{" "}
                  {formatPrice(order.totalAmount)}
                </p>

                <p>
                  <strong>Payment:</strong>{" "}
                  {order.paymentStatus || "—"}
                </p>

                {order.returnStatus === "requested" && (
                  <div className="mt-4 flex gap-3">
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() =>
                        handleReturnAction(order._id, "approve")
                      }
                      className="rounded bg-green-600 px-4 py-2 text-white disabled:opacity-50"
                    >
                      {isUpdating ? "Updating..." : "Approve"}
                    </button>

                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() =>
                        handleReturnAction(order._id, "reject")
                      }
                      className="rounded bg-red-600 px-4 py-2 text-white disabled:opacity-50"
                    >
                      {isUpdating ? "Updating..." : "Reject"}
                    </button>
                  </div>
                )}

                {order.returnStatus === "approved" &&
                  order.paymentMethod === "razorpay" &&
                  order.paymentStatus === "paid" && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleRefund(order._id)}
                      className="mt-4 rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
                    >
                      {isUpdating
                        ? "Updating..."
                        : "Record Completed Test Refund"}
                    </button>
                  )}

                <p className="mt-3 text-sm text-gray-500">
                  Refund status: {order.refundStatus || "—"}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminReturns;

