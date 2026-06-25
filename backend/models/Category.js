import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    image: {
      type: String,
      required: true
    },

    gender: {
      type: String,
      required: true,
      enum: ["men", "women"]
    }
  },
  { timestamps: true }
);

/* Unique per gender */
categorySchema.index({ slug: 1, gender: 1 }, { unique: true });
categorySchema.index({ name: 1, gender: 1 }, { unique: true });

export default mongoose.models.Category ||
  mongoose.model("Category", categorySchema);
