import express from "express";
import protect from "../middleware/protect.js";
import admin from "../middleware/admin.js";




import {
  getDashboard,
  getAdminProducts,
  getAdminProduct,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
  getAdminOrders,
  getAdminOrder,
  updateAdminOrderStatus,
  deleteAdminOrder,
  getAdminUsers,
  getAdminUser,
  blockAdminUser,
  deleteAdminUser,
  getMonthlySalesAnalytics,
  getAdminCategories,
  getAdminCategory,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
} from "../controllers/adminController.js";

const router = express.Router();

// ================= DASHBOARD =================
router.get("/dashboard", protect, admin, getDashboard);

// ================= PRODUCTS =================
router.get("/products", protect, admin, getAdminProducts);
router.get("/products/:id", protect, admin, getAdminProduct);
router.post("/products", protect, admin, createAdminProduct);
router.put("/products/:id", protect, admin, updateAdminProduct);
router.delete("/products/:id", protect, admin, deleteAdminProduct);

// ================= ORDERS =================
router.get("/orders", protect, admin, getAdminOrders);
router.get("/orders/:id", protect, admin, getAdminOrder);
router.put("/orders/:id/status", protect, admin, updateAdminOrderStatus);
router.delete("/orders/:id", protect, admin, deleteAdminOrder);

// ================= USERS =================
router.get("/users", protect, admin, getAdminUsers);
router.get("/users/:id", protect, admin, getAdminUser);
router.put("/users/:id/block", protect, admin, blockAdminUser);
router.delete("/users/:id", protect, admin, deleteAdminUser);

// ================= ANALYTICS =================
router.get("/analytics/monthly-sales", protect, admin, getMonthlySalesAnalytics);

// ================= CATEGORIES =================
router.get("/categories", protect, admin, getAdminCategories);
router.get("/categories/:id", protect, admin, getAdminCategory);
router.post("/categories", protect, admin, createAdminCategory);
router.put("/categories/:id", protect, admin, updateAdminCategory);
router.delete("/categories/:id", protect, admin, deleteAdminCategory);

export default router;
