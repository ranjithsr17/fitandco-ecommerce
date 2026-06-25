import Poster from "../models/Poster.js"; // Ensure the .js extension is present
import { v2 as cloudinary } from "cloudinary";

// GET ALL POSTERS
export const getPosters = async (req, res) => {
  try {
    const posters = await Poster.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, posters });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ADD NEW POSTER
export const addPoster = async (req, res) => {
  try {

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image uploaded",
      });
    }

    const { targetGender } = req.body;

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "posters" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      stream.end(req.file.buffer);
    });

    const poster = await Poster.create({
      imageUrl: result.secure_url,
      targetGender,
    });

    res.status(201).json({ success: true, poster });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE POSTER
export const deletePoster = async (req, res) => {
  try {
    const poster = await Poster.findByIdAndDelete(req.params.id);
    
    if (!poster) {
      return res.status(404).json({ success: false, message: "Poster not found" });
    }

    res.status(200).json({ success: true, message: "Poster deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

