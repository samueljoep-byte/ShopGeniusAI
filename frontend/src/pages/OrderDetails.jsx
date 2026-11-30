
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { getOrderById } from "../services/orderService";
import {
  cancelOrder,
  requestReturn,
} from "../services/returnService";

import OrderTrackingTimeline from "../components/OrderTrackingTimeline";

const OrderDetails = () => {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  // FETCH ORDER DETAILS
  const fetchOrder = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getOrderById(id);

      const orderData =
        response?.data?.data ||
        response?.data ||
        response;

      setOrder(orderData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load order details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  // CANCEL ORDER
  const handleCancelOrder = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setActionError("");
      setActionMessage("");

      await cancelOrder(
        order._id,
        "Customer requested cancellation"
      );

      setActionMessage("Order cancelled successfully.");

      await fetchOrder();
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        "Unable to cancel order."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // REQUEST RETURN
  const handleReturnRequest = async () => {
    const reason = window.prompt(
      "Please enter your reason for returning this order:"
    );

    if (!reason || !reason.trim()) return;

    try {
      setActionLoading(true);
      setActionError("");
      setActionMessage("");

      await requestReturn(order._id, reason.trim());

      setActionMessage(
        "Your return request has been submitted successfully."
      );

      await fetchOrder();
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        "Unable to submit return request."
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg">Loading order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen p-6 text-center">
        <h2 className="text-2xl font-bold text-red-600">
          {error || "Order not found"}
        </h2>

        <Link
          to="/orders"
          className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-3 text-white"
        >
          Back to My Orders
        </Link>
      </div>
    );
  }

  const canCancel =
    !["shipped", "delivered", "cancelled"].includes(
      order.orderStatus
    ) &&
    order.paymentStatus !== "paid";

  const canRequestReturn =
    order.orderStatus === "delivered" &&
    (!order.returnStatus ||
      order.returnStatus === "not_requested");

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-5xl">

        {/* HEADER */}
        <div className="mb-6">
          <Link
            to="/orders"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            ← Back to My Orders
          </Link>

          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            Order Details
          </h1>

          <p className="mt-2 break-all text-sm text-gray-500">
            Order ID: {order._id}
          </p>
        </div>

        {/* ORDER STATUS */}
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Order Status
            </p>

            <p className="mt-2 text-xl font-bold capitalize text-blue-600">
              {order.orderStatus}
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Payment Status
            </p>

            <p className="mt-2 text-xl font-bold capitalize">
              {order.paymentStatus}
            </p>
          </div>
        </div>

        {/* TRACKING TIMELINE */}
        <div className="mb-6 rounded-xl border bg-white p-5 shadow-sm">
          <OrderTrackingTimeline order={order} />
        </div>

        {/* ORDERED PRODUCTS */}
        <div className="mb-6 rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">
            Ordered Products
          </h2>

          <div className="space-y-4">
            {order.items?.map((item, index) => (
              <div
                key={item.product || index}
                className="flex items-center gap-4 border-b pb-4 last:border-0"
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-20 rounded-lg border object-cover"
                  />
                )}

                <div className="flex-1">
                  <h3 className="font-semibold">
                    {item.name}
                  </h3>

                  <p className="text-sm text-gray-500">
                    Quantity: {item.quantity}
                  </p>

                  <p className="text-sm text-gray-500">
                    Price: ₹{item.price.toLocaleString("en-IN")}
                  </p>
                </div>

                <p className="font-bold">
                  ₹{(
                    item.price * item.quantity
                  ).toLocaleString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* SHIPPING ADDRESS */}
        <div className="mb-6 rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">
            Shipping Address
          </h2>

          <div className="space-y-2 text-gray-700">
            <p className="font-semibold">
              {order.shippingAddress?.fullName}
            </p>

            <p>{order.shippingAddress?.phone}</p>

            <p>{order.shippingAddress?.addressLine}</p>

            <p>
              {order.shippingAddress?.city},{" "}
              {order.shippingAddress?.state}
            </p>

            <p>
              {order.shippingAddress?.postalCode},{" "}
              {order.shippingAddress?.country}
            </p>
          </div>
        </div>

        {/* PAYMENT SUMMARY */}
        <div className="mb-6 rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">
            Payment Summary
          </h2>

          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>
                ₹{order.subtotal?.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Shipping Fee</span>
              <span>
                ₹{order.shippingFee?.toLocaleString("en-IN")}
              </span>
            </div>

            <hr />

            <div className="flex justify-between text-lg font-bold">
              <span>Total Amount</span>
              <span>
                ₹{order.totalAmount?.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Payment Method</span>
              <span className="font-semibold uppercase">
                {order.paymentMethod}
              </span>
            </div>
          </div>
        </div>

        {/* CANCELLATION AND RETURN ACTIONS */}
        <div className="mb-6 rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">
            Order Actions
          </h2>

          {actionMessage && (
            <div className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
              {actionMessage}
            </div>
          )}

          {actionError && (
            <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
              {actionError}
            </div>
          )}

          {canCancel && (
            <button
              onClick={handleCancelOrder}
              disabled={actionLoading}
              className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              {actionLoading
                ? "Please wait..."
                : "Cancel Order"}
            </button>
          )}

          {canRequestReturn && (
            <button
              onClick={handleReturnRequest}
              disabled={actionLoading}
              className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {actionLoading
                ? "Please wait..."
                : "Request Return"}
            </button>
          )}

          {order.returnStatus &&
            order.returnStatus !== "not_requested" && (
              <div className="mt-4 rounded-lg bg-gray-100 p-4">
                <p className="font-semibold">
                  Return Status:{" "}
                  <span className="capitalize text-blue-600">
                    {order.returnStatus}
                  </span>
                </p>

                <p className="mt-2 text-sm text-gray-600">
                  Reason: {order.returnReason || "Not provided"}
                </p>

                <p className="mt-2 text-sm text-gray-600">
                  Refund Status:{" "}
                  <span className="capitalize">
                    {order.refundStatus || "Not applicable"}
                  </span>
                </p>
              </div>
            )}

          {!canCancel && !canRequestReturn &&
            (!order.returnStatus ||
              order.returnStatus === "not_requested") && (
              <p className="text-sm text-gray-500">
                No further actions are available for this order.
              </p>
            )}
        </div>

        {/* ORDER DATE */}
        <div className="mb-8 text-sm text-gray-500">
          Order placed:{" "}
          {order.createdAt
            ? new Date(order.createdAt).toLocaleString("en-IN")
            : "Not available"}
        </div>

      </div>
    </div>
  );
};

export default OrderDetails;
