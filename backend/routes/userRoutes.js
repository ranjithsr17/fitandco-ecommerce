import express from "express";
import protect from "../middleware/protect.js";
import admin from "../middleware/admin.js";


import {
  getUserProfile,
  getAllUsers,
  updateUserProfile,
  deleteUserAccount,
} from "../controllers/userController.js";

const router = express.Router();

// ================= GET USER PROFILE =================
router.get("/", protect, getUserProfile);

// ================= GET ALL USERS (ADMIN ONLY) =================
router.get("/all", protect, admin, getAllUsers);

// ================= UPDATE USER PROFILE =================
router.put("/", protect, updateUserProfile);

// ================= DELETE USER ACCOUNT =================
router.delete("/", protect, deleteUserAccount);

export default router;
