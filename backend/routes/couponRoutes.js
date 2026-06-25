import express from "express";
import protect from "../middleware/protect.js";
import admin from "../middleware/admin.js";
import {
  createCoupon,
  getCoupons,
  updateCoupon,
  deleteCoupon,
  applyCoupon, // 👈 add this
} from "../controllers/couponController.js";

const router = express.Router();

router.post("/", protect, admin, createCoupon);
router.get("/", getCoupons);
router.put("/:id", protect, admin, updateCoupon);
router.delete("/:id", protect, admin, deleteCoupon);

// 🔥 NEW
router.post("/apply", protect, applyCoupon);

export default router;