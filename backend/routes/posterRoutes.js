import express from "express";
const router = express.Router();

import upload from "../middleware/uploadMiddleware.js";
import protect from "../middleware/protect.js";
import admin from "../middleware/admin.js";

import { 
  getPosters, 
  addPoster, 
  deletePoster 
} from "../controllers/posterController.js";

router.route("/")
  .get(getPosters)
  .post(protect, admin, upload.single("image"), addPoster);

router.route("/:id")
  .delete(protect, admin, deletePoster);

export default router;