import express from "express";
import protect from "../middleware/protect.js";
import {
  getCart,
  addToCart,
  updateCartQuantity,
  removeFromCart,
} from "../controllers/cartController.js";

const router = express.Router();

// GET USER CART
router.get("/", protect, getCart);

// ADD TO CART
router.post("/", protect, addToCart);

// UPDATE QUANTITY
router.patch("/:id", protect, updateCartQuantity);

// REMOVE ITEM
router.delete("/:id", protect, removeFromCart);

export default router;