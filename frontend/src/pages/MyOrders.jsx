
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { createOrder } from "../services/orderService";

const initialAddress = {
  fullName: "",
  phone: "",
  addressLine: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India"
};

function Checkout() {
  const navigate = useNavigate();
  const { cart, cartTotal, clearCart } = useCart();

  const [address, setAddress] = useState(initialAddress);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const shippingFee = cartTotal >= 1000 ? 0 : 80;
  const total = cartTotal + shippingFee;

  function handleChange(event) {
    setAddress({
      ...address,
      [event.target.name]: event.target.value
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await createOrder({
        shippingAddress: address,
        paymentMethod
      });

      await clearCart();

      navigate(`/orders/${result.data._id}`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to place order"
      );
    } finally {
      setLoading(false);
    }
  }

  if (cart.length === 0) {
    return (
      <main className="p-10 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <button
          onClick={() => navigate("/products")}
          className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-white"
        >
          Shop Now
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-8 p-6 md:grid-cols-3">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl bg-white p-6 shadow md:col-span-2"
      >
        <h1 className="text-2xl font-bold">Checkout</h1>

        {Object.entries({
          fullName: "Full Name",
          phone: "10-digit Phone Number",
          addressLine: "Address",
          city: "City",
          state: "State",
          postalCode: "6-digit Postal Code"
        }).map(([name, label]) => (
          <div key={name}>
            <label className="mb-1 block text-sm font-medium">
              {label}
            </label>
            <input
              name={name}
              value={address[name]}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
            />
          </div>
        ))}

        <h2 className="pt-3 text-lg font-bold">Payment Method</h2>

        <label className="flex gap-2">
          <input
            type="radio"
            value="cod"
            checked={paymentMethod === "cod"}
            onChange={(e) => setPaymentMethod(e.target.value)}
          />
          Cash on Delivery
        </label>

        <label className="flex gap-2">
          <input
            type="radio"
            value="razorpay"
            checked={paymentMethod === "razorpay"}
            onChange={(e) => setPaymentMethod(e.target.value)}
          />
          Online Payment (Razorpay — integration next)
        </label>

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white disabled:opacity-50"
        >
          {loading ? "Placing Order..." : "Place Order"}
        </button>
      </form>

      <aside className="h-fit rounded-xl bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-bold">Order Summary</h2>

        {cart.map((item) => (
          <div
            key={item.product?._id}
            className="mb-3 flex justify-between gap-3 text-sm"
          >
            <span>
              {item.product?.name} × {item.quantity}
            </span>
            <span>
              ₹{(item.product?.price || 0) * item.quantity}
            </span>
          </div>
        ))}

        <hr className="my-4" />

        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>₹{cartTotal.toFixed(2)}</span>
        </div>

        <div className="mt-2 flex justify-between">
          <span>Shipping</span>
          <span>{shippingFee === 0 ? "Free" : `₹${shippingFee}`}</span>
        </div>

        <div className="mt-4 flex justify-between text-lg font-bold">
          <span>Total</span>
          <span>₹{total.toFixed(2)}</span>
        </div>
      </aside>
    </main>
  );
}

export default Checkout;
