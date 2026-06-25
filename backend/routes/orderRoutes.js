import express from "express";
import protect from "../middleware/protect.js";
import adminProtect from "../middleware/admin.js";

import {
  createOrder,
  getUserOrders,
  getOrderById,
  updateOrderPayment,
  cancelOrder,
  updateOrderStatus,
  getAllOrders
} from "../controllers/orderController.js";

const router = express.Router();

/* USER ROUTES */

router.post("/", protect, createOrder);

router.get("/my-orders", protect, getUserOrders);

router.put("/:id/payment", protect, updateOrderPayment);

router.put("/:id/cancel", protect, cancelOrder);

/* ADMIN ROUTES */

router.get("/admin/orders", protect, adminProtect, getAllOrders);

router.put("/:id/status", protect, adminProtect, updateOrderStatus);

/* ORDER DETAILS */

router.get("/:id", protect, getOrderById);

export default router;