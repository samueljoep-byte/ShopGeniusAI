
import Wishlist from "../models/Wishlist.js";
import Product from "../models/Product.js";

async function getOrCreateWishlist(userId) {
  let wishlist = await Wishlist.findOne({ user: userId });

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user: userId,
      products: []
    });
  }

  return wishlist;
}

// GET wishlist
export async function getWishlist(req, res) {
  const wishlist = await getOrCreateWishlist(req.user._id);

  await wishlist.populate("products");

  return res.status(200).json({
    success: true,
    data: wishlist
  });
}

// ADD product to wishlist
export async function addToWishlist(req, res) {
  const { productId } = req.body;

  if (
    typeof productId !== "string" ||
    !/^[a-f\d]{24}$/i.test(productId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Valid productId is required"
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

  const wishlist = await getOrCreateWishlist(req.user._id);

  const alreadyExists = wishlist.products.some(
    (id) => id.toString() === productId
  );

  if (alreadyExists) {
    return res.status(409).json({
      success: false,
      message: "Product already exists in wishlist"
    });
  }

  wishlist.products.push(product._id);
  await wishlist.save();
  await wishlist.populate("products");

  return res.status(200).json({
    success: true,
    message: "Product added to wishlist",
    data: wishlist
  });
}

// REMOVE product from wishlist
export async function removeFromWishlist(req, res) {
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

  const wishlist = await Wishlist.findOne({
    user: req.user._id
  });

  if (!wishlist) {
    return res.status(404).json({
      success: false,
      message: "Wishlist not found"
    });
  }

  wishlist.products = wishlist.products.filter(
    (id) => id.toString() !== productId
  );

  await wishlist.save();
  await wishlist.populate("products");

  return res.status(200).json({
    success: true,
    message: "Product removed from wishlist",
    data: wishlist
  });
}

// CLEAR wishlist
export async function clearWishlist(req, res) {
  const wishlist = await getOrCreateWishlist(req.user._id);

  wishlist.products = [];
  await wishlist.save();

  return res.status(200).json({
    success: true,
    message: "Wishlist cleared",
    data: wishlist
  });
}
