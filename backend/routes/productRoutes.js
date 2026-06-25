import express from "express";

import protect from "../middleware/protect.js";
import admin from "../middleware/admin.js";

/* ================= PRODUCT CONTROLLERS ================= */
import {
  getNavMetadata,
  searchProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllProducts,
  getProductBySlug,
} from "../controllers/productController.js";

/* ================= REVIEW CONTROLLERS ================= */
import {
  createProductReview,
  getProductReviews,
  updateProductReview,
  deleteProductReview,
} from "../controllers/reviewController.js";

const router = express.Router();

/* ======================================================
   1️⃣ NAV + SEARCH (MOST SPECIFIC FIRST)
====================================================== */

router.get("/nav-metadata", getNavMetadata);
router.get("/search", searchProducts);

/* ======================================================
   2️⃣ REVIEW ROUTES (USING SLUG)
====================================================== */

router
  .route("/:slug/reviews")
  .get(getProductReviews)
  .post(protect, createProductReview)
  .put(protect, updateProductReview)
  .delete(protect, deleteProductReview);

/* ======================================================
   3️⃣ GET BY ID (EXPLICIT PREFIX TO AVOID CONFLICT)
====================================================== */

router.get("/id/:id", getProductById);

/* ======================================================
   4️⃣ ADMIN PRODUCT MANAGEMENT
====================================================== */

router.post("/", protect, admin, createProduct);
router.put("/:id", protect, admin, updateProduct);
router.delete("/:id", protect, admin, deleteProduct);

/* ======================================================
   5️⃣ GENERAL LISTING
====================================================== */

router.get("/", getAllProducts);


router.get("/:slug", getProductBySlug);

export default router;