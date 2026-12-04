
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { getOrderById } from "../services/orderService";
import {
  cancelOrder,
  requestReturn,
} from "../services/returnService";

import OrderTrackingTimeline from "../components/OrderTrackingTimeline";

async function requestOrder(id) {
  const response = await getOrderById(id);

  return (
    response?.data?.data ||
    response?.data ||
    response
  );
}

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const OrderDetails = () => {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadedOrderId, setLoadedOrderId] = useState(null);
  const [error, setError] = useState("");

  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const fetchOrder = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const orderData = await requestOrder(id);

      setOrder(orderData);
      setLoadedOrderId(id);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load order details."
      );
      setLoadedOrderId(id);
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Load order when the page opens or the order ID changes.
  useEffect(() => {
    let cancelled = false;

    async function loadOrder() {
      try {
        const orderData = await requestOrder(id);

        if (!cancelled) {
          setOrder(orderData);
          setError("");
          setLoadedOrderId(id);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load order details."
          );
          setLoadedOrderId(id);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadOrder();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Cancel order.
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

  // Request return.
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

  const isLoading = loading || loadedOrderId !== id;
  const currentOrder = loadedOrderId === id ? order : null;
  const currentError = loadedOrderId === id ? error : "";

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg">Loading order details...</p>
      </div>
    );
  }

  if (currentError || !currentOrder) {
    return (
      <div className="min-h-screen p-6 text-center">
        <h2 className="text-2xl font-bold text-red-600">
          {currentError || "Order not found"}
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
      currentOrder.orderStatus
    ) &&
    currentOrder.paymentStatus !== "paid";

  const canRequestReturn =
    currentOrder.orderStatus === "delivered" &&
    (!currentOrder.returnStatus ||
      currentOrder.returnStatus === "not_requested");

  const items =
    currentOrder.items || currentOrder.orderItems || [];

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="mx-auto max-w-5xl">

        {/* HEADER */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/orders"
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              ← Back to My Orders
            </Link>

            <h1 className="mt-3 text-2xl font-bold text-gray-900">
              Order Details
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Order ID: {currentOrder._id}
            </p>
          </div>

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold capitalize text-blue-700">
            {currentOrder.orderStatus || "Pending"}
          </span>
        </div>

        {/* ORDER TRACKING */}
        <div className="mb-6 rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">
            Order Tracking
          </h2>

          <OrderTrackingTimeline order={currentOrder} />
        </div>

        {/* ORDER ITEMS */}
        <div className="mb-6 rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">
            Ordered Products
          </h2>

          <div className="space-y-4">
            {items.length > 0 ? (
              items.map((item, index) => (
                <div
                  key={item._id || item.product?._id || index}
                  className="flex flex-wrap items-center justify-between gap-4 border-b pb-4 last:border-b-0"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold">
                      {item.name || item.product?.name || "Product"}
                    </h3>

                    <p className="text-sm text-gray-500">
                      Quantity: {item.quantity}
                    </p>

                    <p className="text-sm text-gray-500">
                      Price: {formatCurrency(item.price)}
                    </p>
                  </div>

                  <p className="font-bold">
                    {formatCurrency(
                      Number(item.price || 0) *
                        Number(item.quantity || 0)
                    )}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-gray-500">
                No order items found.
              </p>
            )}
          </div>
        </div>

        {/* SHIPPING ADDRESS */}
        <div className="mb-6 rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">
            Shipping Address
          </h2>

          <div className="space-y-2 text-gray-700">
            <p className="font-semibold">
              {currentOrder.shippingAddress?.fullName}
            </p>

            <p>{currentOrder.shippingAddress?.phone}</p>
            <p>{currentOrder.shippingAddress?.addressLine}</p>

            <p>
              {currentOrder.shippingAddress?.city},{" "}
              {currentOrder.shippingAddress?.state}
            </p>

            <p>
              {currentOrder.shippingAddress?.postalCode},{" "}
              {currentOrder.shippingAddress?.country}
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
              <span>{formatCurrency(currentOrder.subtotal)}</span>
            </div>

            <div className="flex justify-between">
              <span>Shipping Fee</span>
              <span>{formatCurrency(currentOrder.shippingFee)}</span>
            </div>

            <hr />

            <div className="flex justify-between text-lg font-bold">
              <span>Total Amount</span>
              <span>{formatCurrency(currentOrder.totalAmount)}</span>
            </div>

            <div className="flex justify-between">
              <span>Payment Method</span>
              <span className="font-semibold uppercase">
                {currentOrder.paymentMethod || "Not available"}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Payment Status</span>
              <span className="font-semibold capitalize">
                {currentOrder.paymentStatus || "Pending"}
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

          <div className="flex flex-wrap gap-3">
            {canCancel && (
              <button
                onClick={handleCancelOrder}
                disabled={actionLoading}
                className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {actionLoading ? "Please wait..." : "Cancel Order"}
              </button>
            )}

            {canRequestReturn && (
              <button
                onClick={handleReturnRequest}
                disabled={actionLoading}
                className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {actionLoading ? "Please wait..." : "Request Return"}
              </button>
            )}
          </div>

          {currentOrder.returnStatus &&
            currentOrder.returnStatus !== "not_requested" && (
              <div className="mt-4 rounded-lg bg-gray-100 p-4">
                <p className="font-semibold">
                  Return Status:{" "}
                  <span className="capitalize text-blue-600">
                    {currentOrder.returnStatus}
                  </span>
                </p>

                <p className="mt-2 text-sm text-gray-600">
                  Reason: {currentOrder.returnReason || "Not provided"}
                </p>

                <p className="mt-2 text-sm text-gray-600">
                  Refund Status:{" "}
                  <span className="capitalize">
                    {currentOrder.refundStatus || "Not applicable"}
                  </span>
                </p>
              </div>
            )}

          {!canCancel &&
            !canRequestReturn &&
            (!currentOrder.returnStatus ||
              currentOrder.returnStatus === "not_requested") && (
              <p className="text-sm text-gray-500">
                No further actions are available for this order.
              </p>
            )}
        </div>

        {/* ORDER DATE */}
        <div className="mb-8 text-sm text-gray-500">
          Order placed:{" "}
          {currentOrder.createdAt
            ? new Date(currentOrder.createdAt).toLocaleString("en-IN")
            : "Not available"}
        </div>

      </div>
    </div>
  );
};

export default OrderDetails;

