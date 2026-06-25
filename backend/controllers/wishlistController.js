import Wishlist from "../models/Wishlist.js";
import { successResponse, errorResponse } from "../utils/response.js";

// ================= GET USER WISHLIST =================
export const getUserWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.find({
      user: req.user._id,
    }).populate("product");

    const products = wishlist.map((item) => item.product);

    return successResponse(res, "Wishlist fetched successfully", products);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ================= ADD TO WISHLIST =================
export const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    const exists = await Wishlist.findOne({
      user: req.user._id,
      product: productId,
    });

    if (exists) {
      return errorResponse(res, "Product already in wishlist", 400);
    }

    const newItem = await Wishlist.create({
      user: req.user._id,
      product: productId,
    });

    return successResponse(res, "Added to wishlist successfully", newItem, 201);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ================= REMOVE FROM WISHLIST =================
export const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    const item = await Wishlist.findOneAndDelete({
      user: req.user._id,
      product: productId,
    });

    if (!item) {
      return errorResponse(res, "Item not found in wishlist", 404);
    }

    return successResponse(res, "Removed from wishlist successfully");
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};
