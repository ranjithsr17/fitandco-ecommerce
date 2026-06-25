import express from "express";
import protect from "../middleware/protect.js";
import admin from "../middleware/admin.js";
import {
  createQuery,
  getMyQueries,
  getAllQueries,
  replyToQuery,
  updateQueryStatus,
  deleteQuery,
} from "../controllers/helpController.js";

const router = express.Router();

/* ===== PUBLIC ===== */
// Anyone (guest or logged-in) can submit a support query
router.post("/", createQuery);

/* ===== LOGGED-IN USER ===== */
// View my own submitted queries + admin replies
router.get("/my", protect, getMyQueries);

/* ===== ADMIN ===== */
router.get("/", protect, admin, getAllQueries);
router.put("/:id/reply", protect, admin, replyToQuery);
router.put("/:id/status", protect, admin, updateQueryStatus);
router.delete("/:id", protect, admin, deleteQuery);

export default router;
