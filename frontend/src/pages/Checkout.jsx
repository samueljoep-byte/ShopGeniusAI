
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useCart } from "../hooks/useCart";
import ProductImage from "../components/ProductImage";
import { createOrder } from "../services/orderService";

import {
  createPaymentOrder,
  verifyPayment,
} from "../services/paymentService";

import { loadRazorpay } from "../utils/razorpay";

const SHIPPING_FEE = 80;
const FREE_SHIPPING_THRESHOLD = 1000;

const SHIPPING_FIELDS = [
  {
    name: "fullName",
    label: "Full Name",
    placeholder: "Enter your full name",
    type: "text",
    autoComplete: "name",
  },
  {
    name: "phone",
    label: "Phone Number",
    placeholder: "10-digit mobile number",
    type: "tel",
    autoComplete: "tel",
    maxLength: 10,
  },
  {
    name: "addressLine",
    label: "Street Address",
    placeholder: "House number, street, area",
    type: "text",
    autoComplete: "street-address",
  },
  {
    name: "city",
    label: "City",
    placeholder: "Enter your city",
    type: "text",
    autoComplete: "address-level2",
  },
  {
    name: "state",
    label: "State",
    placeholder: "Enter your state",
    type: "text",
    autoComplete: "address-level1",
  },
  {
    name: "postalCode",
    label: "Postal Code",
    placeholder: "6-digit PIN code",
    type: "text",
    autoComplete: "postal-code",
    maxLength: 6,
  },
];

function formatPrice(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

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

  const shippingFee =
    subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

  const totalAmount = subtotal + shippingFee;

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "phone" || name === "postalCode") {
      const digitsOnly = value.replace(/\D/g, "");
      setForm((previous) => ({
        ...previous,
        [name]: digitsOnly,
      }));
      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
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

    if (
      !paymentOrder?.keyId ||
      !paymentOrder?.razorpayOrderId ||
      !paymentOrder?.amount
    ) {
      throw new Error("Invalid payment details received from the server.");
    }

    return new Promise((resolve, reject) => {
      const options = {
        key: paymentOrder.keyId,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency || "INR",
        name: "ShopGenius AI",
        description: "ShopGenius AI Order",
        order_id: paymentOrder.razorpayOrderId,

        prefill: {
          name: form.fullName,
          contact: form.phone,
        },

        notes: {
          orderId,
        },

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
          color: "#4f46e5",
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

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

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
      <main className="flex min-h-[65vh] items-center justify-center px-4 py-16">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-indigo-50 text-5xl">
            🛒
          </div>

          <h1 className="mt-6 text-3xl font-extrabold text-gray-900">
            Your cart is empty
          </h1>

          <p className="mt-3 text-gray-500">
            Add some products before proceeding to checkout.
          </p>

          <Link
            to="/products"
            className="mt-7 inline-flex rounded-xl bg-indigo-600 px-7 py-3.5 font-semibold text-white transition hover:bg-indigo-700"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <Link
            to="/cart"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
          >
            ← Back to Cart
          </Link>

          <p className="mt-5 text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Almost there
          </p>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Secure Checkout
          </h1>

          <p className="mt-2 text-gray-500">
            Complete your delivery information and choose your payment method.
          </p>
        </div>

        <div className="mb-8 grid grid-cols-3 gap-2 sm:gap-4">
          {[
            ["01", "Shopping Cart", "Completed"],
            ["02", "Checkout", "Current"],
            ["03", "Confirmation", "Upcoming"],
          ].map(([number, label, status], index) => (
            <div
              key={number}
              className={`rounded-xl border p-3 sm:p-4 ${
                index === 1
                  ? "border-indigo-200 bg-indigo-50"
                  : "border-gray-100 bg-white"
              }`}
            >
              <p
                className={`text-xs font-bold ${
                  index === 1 ? "text-indigo-600" : "text-gray-400"
                }`}
              >
                STEP {number}
              </p>

              <p className="mt-1 text-xs font-semibold text-gray-800 sm:text-sm">
                {label}
              </p>

              <p className="mt-1 hidden text-xs text-gray-400 sm:block">
                {status}
              </p>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid items-start gap-8 lg:grid-cols-3"
        >
          <div className="space-y-7 lg:col-span-2">
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-xl">
                  <span aria-hidden="true">📍</span>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Delivery Address
                  </h2>
                  <p className="text-sm text-gray-500">
                    Where should we deliver your order?
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {SHIPPING_FIELDS.map((field) => (
                  <div
                    key={field.name}
                    className={
                      field.name === "addressLine"
                        ? "sm:col-span-2"
                        : ""
                    }
                  >
                    <label
                      htmlFor={field.name}
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      {field.label}
                      <span className="ml-1 text-red-500">*</span>
                    </label>

                    <input
                      id={field.name}
                      name={field.name}
                      type={field.type}
                      value={form[field.name]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      autoComplete={field.autoComplete}
                      maxLength={field.maxLength}
                      inputMode={
                        field.name === "phone" ||
                        field.name === "postalCode"
                          ? "numeric"
                          : undefined
                      }
                      required
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                    />
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                <span className="font-semibold text-gray-800">
                  Delivery country:
                </span>{" "}
                India
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-xl">
                  <span aria-hidden="true">💳</span>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Payment Method
                  </h2>
                  <p className="text-sm text-gray-500">
                    Select how you would like to pay.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <label
                  className={`flex cursor-pointer items-start gap-4 rounded-xl border p-4 transition ${
                    paymentMethod === "cod"
                      ? "border-indigo-500 bg-indigo-50/50 ring-2 ring-indigo-100"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={(event) =>
                      setPaymentMethod(event.target.value)
                    }
                    className="mt-1 h-4 w-4 accent-indigo-600"
                  />

                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      Cash on Delivery
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      Pay when your order arrives.
                    </p>
                  </div>

                  <span className="text-xl" aria-hidden="true">
                    💵
                  </span>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-4 rounded-xl border p-4 transition ${
                    paymentMethod === "razorpay"
                      ? "border-indigo-500 bg-indigo-50/50 ring-2 ring-indigo-100"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="razorpay"
                    checked={paymentMethod === "razorpay"}
                    onChange={(event) =>
                      setPaymentMethod(event.target.value)
                    }
                    className="mt-1 h-4 w-4 accent-indigo-600"
                  />

                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-gray-900">
                        Razorpay
                      </p>
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">
                        TEST MODE
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-gray-500">
                      Online payment through Razorpay test checkout.
                    </p>
                  </div>

                  <span className="text-xl" aria-hidden="true">
                    🔒
                  </span>
                </label>
              </div>

              {paymentMethod === "razorpay" && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  Test payment only. Make sure your backend Razorpay
                  credentials are configured for test mode. Do not use
                  real payment credentials for this development flow.
                </div>
              )}
            </section>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <p className="font-bold">Unable to complete checkout</p>
                <p className="mt-1">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-4 font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Processing your order...
                </>
              ) : paymentMethod === "razorpay" ? (
                `Pay ${formatPrice(totalAmount)} with Razorpay (Test)`
              ) : (
                `Place COD Order · ${formatPrice(totalAmount)}`
              )}
            </button>

            <p className="text-center text-xs leading-5 text-gray-400">
              By placing your order, you confirm that your delivery
              information is correct.
            </p>
          </div>

          <aside className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:sticky lg:top-24 sm:p-6">
            <h2 className="text-xl font-bold text-gray-900">
              Order Summary
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {cartItems.length} product
              {cartItems.length === 1 ? "" : "s"}
            </p>

            <div className="mt-6 max-h-80 space-y-4 overflow-y-auto">
              {cartItems.map((item) => {
                const product = item.product || item;
                const productId = product._id || product.id;
                const quantity = Number(item.quantity) || 1;

                return (
                  <div
                    key={productId}
                    className="flex items-center gap-3"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gray-50">
                      <ProductImage
                        src={product.image}
                        alt={product.name || "Product"}
                        className="h-full w-full object-contain p-1"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-semibold text-gray-800">
                        {product.name || "Product"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Qty: {quantity}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-bold text-gray-900">
                      {formatPrice(
                        Number(product.price) * quantity
                      )}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 space-y-4 border-t border-gray-100 pt-5 text-sm">
              <div className="flex justify-between gap-3 text-gray-600">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-900">
                  {formatPrice(subtotal)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-gray-600">
                <span>Shipping</span>
                <span className="font-semibold text-gray-900">
                  {shippingFee === 0
                    ? "FREE"
                    : formatPrice(shippingFee)}
                </span>
              </div>

              {shippingFee > 0 && (
                <div className="rounded-lg bg-indigo-50 p-3 text-xs leading-5 text-indigo-700">
                  Add {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)}
                  {" "}more to unlock free shipping.
                </div>
              )}

              <div className="border-t border-dashed border-gray-200 pt-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-base font-bold text-gray-900">
                    Total Amount
                  </span>

                  <span className="text-xl font-extrabold text-indigo-600">
                    {formatPrice(totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-gray-100 pt-5 text-xs text-gray-500">
              <p className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Secure order processing
              </p>
              <p className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Protected payment verification
              </p>
              <p className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Delivery within India
              </p>
            </div>
          </aside>
        </form>
      </div>
    </main>
  );
};

export default Checkout;
