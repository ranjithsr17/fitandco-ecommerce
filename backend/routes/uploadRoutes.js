import express from "express";
import multer from "multer";
import protect from "../middleware/protect.js";
import admin from "../middleware/admin.js";
import { uploadImage } from "../controllers/uploadController.js";

const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({ storage });

// IMPORTANT: just "/"
router.post("/", protect, admin, upload.single("image"), uploadImage);

export default router;