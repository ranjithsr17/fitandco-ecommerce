import mongoose from "mongoose";
import { successResponse, errorResponse } from "../utils/response.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

/* ================= GET CART ================= */
export const getCart = async (req, res) => {
  try {
    const cartItems = await Cart.find({ user: req.user._id })
      .populate({
        path: "product",
        select: "name price slug variants",
      })
      .sort({ createdAt: -1 })
      .lean();

    // Attach only selected variant image
    const formattedCart = cartItems.map((item) => {
      const matchedVariant = item.product.variants.find(
        (v) => v.color === item.variant.color
      );

      const selectedSize = matchedVariant?.sizes?.find(
  (s) =>
    s.size.toLowerCase() ===
    item.variant.size.toLowerCase()
);

return {
  ...item,
  product: {
    _id: item.product._id,
    name: item.product.name,
    price: item.product.price,
    slug: item.product.slug,
    image: matchedVariant?.images?.[0] || null,
  },
  maxStock: selectedSize?.stock ?? 0,  // 🔥 ADD THIS
};
    });

    const totalAmount = formattedCart.reduce((acc, item) => {
      return acc + item.product.price * item.quantity;
    }, 0);

    return successResponse(
  res,
  "Cart retrieved successfully",
  formattedCart
);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= ADD / UPDATE CART ================= */
export const addToCart = async (req, res) => {
  try {
    const { productId, quantity, variant } = req.body;

    // 🔥 Basic Validation
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return errorResponse(res, "Invalid product ID", 400);
    }

    if (!variant?.color || !variant?.size) {
      return errorResponse(res, "Product variant is required", 400);
    }

    if (!quantity || quantity <= 0) {
      return errorResponse(res, "Quantity must be greater than 0", 400);
    }

    // 🔥 Fetch Product
    const product = await Product.findById(productId);
    if (!product) {
      return errorResponse(res, "Product not found", 404);
    }

    // 🔥 Find Variant
    const selectedVariant = product.variants.find(
  (v) =>
    v.color.toLowerCase() === String(variant.color).toLowerCase()
);


    if (!selectedVariant) {
      return errorResponse(res, "Color variant not found", 400);
    }

    // 🔥 Find Size
    const selectedSize = selectedVariant?.sizes.find(
  (s) =>
    s.size.toLowerCase() === String(variant.size).toLowerCase()
);

    if (!selectedSize) {
      return errorResponse(res, "Size not available", 400);
    }

    // 🔥 Check Existing Cart Item
    const existingItem = await Cart.findOne({
      user: req.user._id,
      product: productId,
      "variant.color": variant.color,
      "variant.size": variant.size,
    });

    const finalQuantity = existingItem
  ? existingItem.quantity + quantity
  : quantity;

if (finalQuantity > selectedSize.stock) {
  return errorResponse(res, "Insufficient stock", 400);
}

    // 🔥 Update Existing Item
    if (existingItem) {
      existingItem.quantity = finalQuantity;
      await existingItem.save();

      return successResponse(
        res,
        "Cart updated successfully",
        existingItem
      );
    }

    // 🔥 Create New Cart Item
    const newItem = await Cart.create({
      user: req.user._id,
      product: productId,
      quantity,
      variant: {
        color: variant.color,
        size: variant.size,
      },
    });

    return successResponse(res, "Item added to cart", newItem, 201);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= UPDATE QUANTITY ================= */
export const updateCartQuantity = async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return errorResponse(res, "Invalid cart ID", 400);
    }

    if (!quantity || quantity < 1) {
      return errorResponse(res, "Quantity must be at least 1", 400);
    }

    const cartItem = await Cart.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate("product");

    if (!cartItem) {
      return errorResponse(res, "Cart item not found", 404);
    }

    const selectedVariant = cartItem.product.variants.find(
  (v) =>
    v.color.toLowerCase() ===
    cartItem.variant.color.toLowerCase()
);


    const selectedSize = selectedVariant?.sizes.find(
  (s) =>
    s.size.toLowerCase() ===
    cartItem.variant.size.toLowerCase()
);

    if (!selectedSize || quantity > selectedSize.stock) {
      return errorResponse(res, "Insufficient stock", 400);
    }

    cartItem.quantity = quantity;
    await cartItem.save();

    return successResponse(res, "Quantity updated", cartItem);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= REMOVE ITEM ================= */
export const removeFromCart = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return errorResponse(res, "Invalid cart ID", 400);
    }

    const deletedItem = await Cart.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!deletedItem) {
      return errorResponse(res, "Item not found", 404);
    }

    return successResponse(res, "Item removed from cart", null);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};