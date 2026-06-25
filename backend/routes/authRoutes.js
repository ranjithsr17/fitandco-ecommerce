import express from "express";
import protect from "../middleware/protect.js";
import {
  register,
  login,
  getMe,
  updateProfile,
  updatePreferences,
  changePassword,
  deleteAccount,
  forgotPassword,
  verifyOTP,
  resetPassword,
} from "../controllers/authController.js";

const router = express.Router();

// Public Routes
router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOTP);
router.post("/reset-password", resetPassword);

// Protected Routes
router.get("/me", protect, getMe);
router.put("/update-profile", protect, updateProfile);
router.put("/preferences", protect, updatePreferences);
router.put("/change-password", protect, changePassword);
router.delete("/delete", protect, deleteAccount);

export default router;





