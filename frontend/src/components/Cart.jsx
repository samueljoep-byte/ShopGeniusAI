import ProductImage from "./ProductImage";
function Cart({ cart, onUpdateQuantity, onRemove }) {
  const subtotal = cart.reduce(
    (total, product) =>
      total + product.price * product.quantity,
    0
  );

  const totalItems = cart.reduce(
    (total, product) => total + product.quantity,
    0
  );

  return (
    <section className="cart-page">
      <div className="cart-heading">
        <div>
          <p className="section-label">YOUR SHOPPING</p>
          <h2>Shopping Cart</h2>
          <p>{totalItems} item(s) in your cart</p>
        </div>
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Add some products to start shopping!</p>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map((product) => (
              <div className="cart-item" key={product.id}>
               <ProductImage
  src={product.image}
  alt={product.name}
  className="cart-product-image"
/>

                <div className="cart-product-info">
                  <h3>{product.name}</h3>
                  <p>{product.category}</p>
                  <strong>
                    ₹{product.price.toLocaleString("en-IN")}
                  </strong>

                  <div className="quantity-controls">
                    <button
                      onClick={() =>
                        onUpdateQuantity(product.id, -1)
                      }
                      disabled={product.quantity <= 1}
                    >
                      −
                    </button>

                    <span>{product.quantity}</span>

                    <button
                      onClick={() =>
                        onUpdateQuantity(product.id, 1)
                      }
                    >
                      +
                    </button>
                  </div>

                  <button
                    className="remove-button"
                    onClick={() => onRemove(product.id)}
                  >
                    Remove
                  </button>
                </div>

                <div className="cart-item-total">
                  ₹
                  {(product.price * product.quantity)
                    .toLocaleString("en-IN")}
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h3>Order Summary</h3>

            <div className="summary-row">
              <span>Total Items</span>
              <span>{totalItems}</span>
            </div>

            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>

            <div className="summary-row">
              <span>Delivery</span>
              <span>Free</span>
            </div>

            <hr />

            <div className="summary-total">
              <strong>Total</strong>
              <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
            </div>

            <button
              className="checkout-button"
              onClick={() =>
                alert("Checkout will be implemented in a future lesson!")
              }
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default Cart;

