import express from "express";
import protect from "../middleware/protect.js";
import admin from "../middleware/admin.js";
import {
  createComboOffer,
  getAllComboOffers,
  getActiveComboOffers,
  updateComboOffer,
  deleteComboOffer,
  toggleComboOffer,
} from "../controllers/comboOfferController.js";

const router = express.Router();

// Public — storefront shows active offers
router.get("/active", getActiveComboOffers);

// Admin only
router.get("/", protect, admin, getAllComboOffers);
router.post("/", protect, admin, createComboOffer);
router.put("/:id", protect, admin, updateComboOffer);
router.patch("/:id/toggle", protect, admin, toggleComboOffer);
router.delete("/:id", protect, admin, deleteComboOffer);

export default router;
