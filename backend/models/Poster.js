import mongoose from "mongoose";

const posterSchema = new mongoose.Schema({
  imageUrl: {
    type: String,
    required: [true, "Image URL is required"],
  },
  targetGender: {
    type: String,
    enum: ["men", "women"],
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Using export default for ES Modules
const Poster = mongoose.model("Poster", posterSchema);
export default Poster;