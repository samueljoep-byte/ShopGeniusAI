
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useCart } from "../context/CartContext";
import { createOrder } from "../services/orderService";

import {
  createPaymentOrder,
  verifyPayment,
} from "../services/paymentService";

import { loadRazorpay } from "../utils/razorpay";

const Checkout = () => {
  const navigate = useNavigate();

  const { cart, cartTotal } = useCart();

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    postalCode: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const cartItems = cart || [];
  const subtotal = Number(cartTotal || 0);
  const shippingFee = subtotal >= 1000 ? 0 : 80;
  const totalAmount = subtotal + shippingFee;

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const validateForm = () => {
    if (Object.values(form).some((value) => !value.trim())) {
      return "Please complete all shipping details.";
    }

    if (!/^[0-9]{10}$/.test(form.phone)) {
      return "Enter a valid 10-digit phone number.";
    }

    if (!/^[0-9]{6}$/.test(form.postalCode)) {
      return "Enter a valid 6-digit postal code.";
    }

    if (!cartItems.length) {
      return "Your cart is empty.";
    }

    return "";
  };

  const processRazorpayPayment = async (orderId) => {
    const loaded = await loadRazorpay();

    if (!loaded) {
      throw new Error("Unable to load Razorpay checkout.");
    }

    const paymentOrder = await createPaymentOrder(orderId);

    return new Promise((resolve, reject) => {
      const options = {
        key: paymentOrder.keyId,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        name: "ShopGenius AI",
        description: "ShopGenius AI Order",
        order_id: paymentOrder.razorpayOrderId,

        handler: async (response) => {
          try {
            await verifyPayment({
              orderId,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });

            resolve(true);
          } catch (err) {
            reject(
              new Error(
                err.response?.data?.message ||
                "Payment verification failed."
              )
            );
          }
        },

        modal: {
          ondismiss: () => {
            reject(
              new Error(
                "Payment window closed. Your order is still pending."
              )
            );
          },
        },

        theme: {
          color: "#2563eb",
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        reject(
          new Error(
            response.error?.description || "Payment failed."
          )
        );
      });

      razorpay.open();
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const orderData = {
        shippingAddress: {
          ...form,
          country: "India",
        },
        paymentMethod,
      };

      const result = await createOrder(orderData);

      // Supports either an Axios response or response.data.
      const order =
        result?.data?.data ||
        result?.data ||
        result;

      const orderId = order?._id;

      if (!orderId) {
        throw new Error("Order ID was not returned by the server.");
      }

      if (paymentMethod === "razorpay") {
        await processRazorpayPayment(orderId);
      }

      navigate(`/orders/${orderId}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to process your order."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!cartItems.length) {
    return (
      <div className="mx-auto max-w-3xl p-10 text-center">
        <h2 className="text-2xl font-bold">Your cart is empty</h2>

        <button
          onClick={() => navigate("/products")}
          className="mt-5 rounded-lg bg-blue-600 px-6 py-3 text-white"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 p-6 md:grid-cols-3">

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border p-6 md:col-span-2"
      >
        <h1 className="text-2xl font-bold">Checkout</h1>

        <h2 className="text-lg font-semibold">
          Shipping Information
        </h2>

        {[
          ["fullName", "Full Name"],
          ["phone", "Phone Number"],
          ["addressLine", "Address"],
          ["city", "City"],
          ["state", "State"],
          ["postalCode", "Postal Code"],
        ].map(([name, label]) => (
          <div key={name}>
            <label className="mb-1 block text-sm font-medium">
              {label}
            </label>

            <input
              name={name}
              value={form[name]}
              onChange={handleChange}
              placeholder={`Enter ${label}`}
              className="w-full rounded-lg border p-3"
              required
            />
          </div>
        ))}

        <h2 className="text-lg font-semibold">
          Payment Method
        </h2>

        <label className="flex items-center gap-3 rounded-lg border p-4">
          <input
            type="radio"
            name="paymentMethod"
            value="cod"
            checked={paymentMethod === "cod"}
            onChange={(e) => setPaymentMethod(e.target.value)}
          />
          Cash on Delivery
        </label>

        <label className="flex items-center gap-3 rounded-lg border p-4">
          <input
            type="radio"
            name="paymentMethod"
            value="razorpay"
            checked={paymentMethod === "razorpay"}
            onChange={(e) => setPaymentMethod(e.target.value)}
          />
          Razorpay (Test Mode)
        </label>

        {error && (
          <div className="rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 p-4 font-semibold text-white disabled:opacity-50"
        >
          {loading
            ? "Processing..."
            : paymentMethod === "razorpay"
              ? "Pay with Razorpay (Test)"
              : "Place COD Order"}
        </button>
      </form>

      <aside className="h-fit space-y-4 rounded-xl border p-6">
        <h2 className="text-xl font-bold">Order Summary</h2>

        {cartItems.map((item) => {
          const product = item.product || item;

          return (
            <div
              key={product._id}
              className="flex justify-between gap-3 text-sm"
            >
              <span>
                {product.name} × {item.quantity}
              </span>

              <span>
                ₹{(
                  product.price * item.quantity
                ).toLocaleString("en-IN")}
              </span>
            </div>
          );
        })}

        <hr />

        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>₹{subtotal.toLocaleString("en-IN")}</span>
        </div>

        <div className="flex justify-between">
          <span>Shipping</span>
          <span>
            {shippingFee === 0 ? "FREE" : `₹${shippingFee}`}
          </span>
        </div>

        <hr />

        <div className="flex justify-between text-lg font-bold">
          <span>Total</span>
          <span>₹{totalAmount.toLocaleString("en-IN")}</span>
        </div>
      </aside>
    </div>
  );
};

export default Checkout;
