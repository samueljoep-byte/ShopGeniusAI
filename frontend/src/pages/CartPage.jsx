import ProductImage from "../components/ProductImage";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function CartPage() {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartTotal
  } = useCart();

  const shippingFee = cartTotal >= 1000 ? 0 : 80;
  const total = cartTotal + shippingFee;

  if (!cart || cart.length === 0) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-16 text-center">
        <h1 className="text-3xl font-bold">Your Cart is Empty</h1>
        <p className="mt-3 text-gray-500">
          Add some products to continue shopping.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 text-white"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="mb-8 text-3xl font-bold">Shopping Cart</h1>

      <div className="grid gap-8 md:grid-cols-3">
        <div className="space-y-4 md:col-span-2">
          {cart.map((item) => {
            const product = item.product;

            return (
              <div
                key={product._id}
                className="flex flex-col gap-4 rounded-xl border bg-white p-5 sm:flex-row sm:items-center"
              >
                <ProductImage
  src={product.image}
  alt={product.name}
  className="h-24 w-24 rounded-lg object-cover"
/>

                <div className="flex-1">
                  <h2 className="font-semibold">{product.name}</h2>
                  <p className="mt-1 text-gray-600">
                    ₹{product.price}
                  </p>

                  <div className="mt-3 flex items-center gap-3">
                    <button
                      onClick={() =>
                        updateQuantity(product._id, item.quantity - 1)
                      }
                      disabled={item.quantity <= 1}
                      className="rounded border px-3 py-1 disabled:opacity-40"
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        updateQuantity(product._id, item.quantity + 1)
                      }
                      disabled={item.quantity >= product.stock}
                      className="rounded border px-3 py-1 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-bold">
                    ₹{(product.price * item.quantity).toFixed(2)}
                  </p>

                  <button
                    onClick={() => removeFromCart(product._id)}
                    className="mt-3 text-sm text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}

          <button
            onClick={clearCart}
            className="text-sm text-red-600 hover:underline"
          >
            Clear Cart
          </button>
        </div>

        <div className="h-fit rounded-xl border bg-white p-6">
          <h2 className="mb-5 text-xl font-bold">Order Summary</h2>

          <div className="flex justify-between py-2">
            <span>Subtotal</span>
            <span>₹{cartTotal.toFixed(2)}</span>
          </div>

          <div className="flex justify-between py-2">
            <span>Shipping</span>
            <span>
              {shippingFee === 0 ? "FREE" : `₹${shippingFee}`}
            </span>
          </div>

          <hr className="my-4" />

          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span>₹{total.toFixed(2)}</span>
          </div>

          <Link
            to="/checkout"
            className="mt-6 block rounded-lg bg-indigo-600 px-5 py-3 text-center font-semibold text-white hover:bg-indigo-700"
          >
            Proceed to Checkout
          </Link>

          <Link
            to="/products"
            className="mt-4 block text-center text-sm text-indigo-600"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default CartPage;
