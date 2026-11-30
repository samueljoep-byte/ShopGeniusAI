
import { useEffect, useState } from "react";
import api from "../services/api";
import {
  updateReturnRequest,
  updateRefundStatus,
} from "../services/returnService";

const AdminReturns = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReturns = async () => {
    try {
      setLoading(true);

      const response = await api.get("/admin/orders");

      const allOrders = response.data.data || [];

      setOrders(
        allOrders.filter(
          (order) =>
            order.returnStatus &&
            order.returnStatus !== "not_requested"
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load return requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReturns();
  }, []);

  const handleReturnAction = async (orderId, action) => {
    try {
      await updateReturnRequest(orderId, action);
      await loadReturns();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update return request."
      );
    }
  };

  const handleRefund = async (orderId) => {
    const refundId = window.prompt(
      "Enter the Razorpay refund ID after issuing the refund in Razorpay Test Mode:"
    );

    if (!refundId?.trim()) return;

    try {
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
    }
  };

  if (loading) return <p className="p-6">Loading returns...</p>;

  return (
    <div className="mx-auto max-w-6xl p-6">
      <h1 className="mb-6 text-3xl font-bold">
        Return & Refund Management
      </h1>

      {error && (
        <p className="mb-4 rounded bg-red-100 p-3 text-red-700">
          {error}
        </p>
      )}

      {orders.length === 0 ? (
        <p>No return requests found.</p>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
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
                    {order.shippingAddress?.fullName}
                  </p>
                </div>

                <span className="rounded bg-blue-100 px-3 py-1 text-blue-700">
                  {order.returnStatus}
                </span>
              </div>

              <p className="mt-3">
                <strong>Reason:</strong> {order.returnReason}
              </p>

              <p>
                <strong>Total:</strong> ₹{order.totalAmount}
              </p>

              <p>
                <strong>Payment:</strong> {order.paymentStatus}
              </p>

              {order.returnStatus === "requested" && (
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() =>
                      handleReturnAction(order._id, "approve")
                    }
                    className="rounded bg-green-600 px-4 py-2 text-white"
                  >
                    Approve
                  </button>

                  <button
                    onClick={() =>
                      handleReturnAction(order._id, "reject")
                    }
                    className="rounded bg-red-600 px-4 py-2 text-white"
                  >
                    Reject
                  </button>
                </div>
              )}

              {order.returnStatus === "approved" &&
                order.paymentMethod === "razorpay" &&
                order.paymentStatus === "paid" && (
                  <button
                    onClick={() => handleRefund(order._id)}
                    className="mt-4 rounded bg-blue-600 px-4 py-2 text-white"
                  >
                    Record Completed Test Refund
                  </button>
                )}

              <p className="mt-3 text-sm text-gray-500">
                Refund status: {order.refundStatus}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminReturns;
