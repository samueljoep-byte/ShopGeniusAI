
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({
      user: userId,
      items: []
    });
  }

  return cart;
}

// GET logged-in user's cart
export async function getCart(req, res) {
  const cart = await getOrCreateCart(req.user._id);

  await cart.populate("items.product");

  return res.status(200).json({
    success: true,
    data: cart
  });
}

// ADD product to cart
export async function addToCart(req, res) {
  const { productId, quantity = 1 } = req.body;

  if (
    typeof productId !== "string" ||
    !/^[a-f\d]{24}$/i.test(productId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Valid productId is required"
    });
  }

  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 100
  ) {
    return res.status(400).json({
      success: false,
      message: "Quantity must be between 1 and 100"
    });
  }

  const product = await Product.findOne({
    _id: productId,
    isActive: true
  });

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found"
    });
  }

  if (product.stock < quantity) {
    return res.status(400).json({
      success: false,
      message: "Insufficient product stock"
    });
  }

  const cart = await getOrCreateCart(req.user._id);

  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId
  );

  const newQuantity = existingItem
    ? existingItem.quantity + quantity
    : quantity;

  if (newQuantity > product.stock) {
    return res.status(400).json({
      success: false,
      message: "Requested quantity exceeds available stock"
    });
  }

  if (existingItem) {
    existingItem.quantity = newQuantity;
  } else {
    cart.items.push({
      product: productId,
      quantity
    });
  }

  await cart.save();
  await cart.populate("items.product");

  return res.status(200).json({
    success: true,
    message: "Product added to cart",
    data: cart
  });
}

// UPDATE cart item quantity
export async function updateCartItem(req, res) {
  const { quantity } = req.body;
  const { productId } = req.params;

  if (
    typeof productId !== "string" ||
    !/^[a-f\d]{24}$/i.test(productId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID"
    });
  }

  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 100
  ) {
    return res.status(400).json({
      success: false,
      message: "Quantity must be between 1 and 100"
    });
  }

  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    return res.status(404).json({
      success: false,
      message: "Cart not found"
    });
  }

  const item = cart.items.find(
    (entry) => entry.product.toString() === productId
  );

  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Cart item not found"
    });
  }

  const product = await Product.findOne({
    _id: productId,
    isActive: true
  });

  if (!product || quantity > product.stock) {
    return res.status(400).json({
      success: false,
      message: "Requested quantity is unavailable"
    });
  }

  item.quantity = quantity;

  await cart.save();
  await cart.populate("items.product");

  return res.status(200).json({
    success: true,
    message: "Cart updated",
    data: cart
  });
}

// REMOVE product from cart
export async function removeFromCart(req, res) {
  const { productId } = req.params;

  if (
    typeof productId !== "string" ||
    !/^[a-f\d]{24}$/i.test(productId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID"
    });
  }

  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    return res.status(404).json({
      success: false,
      message: "Cart not found"
    });
  }

  cart.items = cart.items.filter(
    (item) => item.product.toString() !== productId
  );

  await cart.save();

  return res.status(200).json({
    success: true,
    message: "Product removed from cart",
    data: cart
  });
}

// CLEAR entire cart
export async function clearCart(req, res) {
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    return res.status(200).json({
      success: true,
      message: "Cart is already empty",
      data: { items: [] }
    });
  }

  cart.items = [];
  await cart.save();

  return res.status(200).json({
    success: true,
    message: "Cart cleared",
    data: cart
  });
}
