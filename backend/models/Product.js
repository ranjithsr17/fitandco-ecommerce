import mongoose from "mongoose";

/* ================= SIZE + STOCK ================= */
const sizeStockSchema = new mongoose.Schema(
  {
    size: {
      type: String,
      required: true,
      trim: true,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

/* ================= VARIANT (COLOR) ================= */
const variantSchema = new mongoose.Schema(
  {
    color: {
      type: String,
      required: true,
      trim: true,
    },
    images: {
      type: [String],
      required: true,
    },
    sizes: {
      type: [sizeStockSchema],
      default: [],
    },
  },
  { _id: false }
);

/* ================= PRODUCT ================= */
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    categorySlug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    gender: {
      type: String,
      required: true,
      enum: ["men", "women"],
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    numReviews: {
      type: Number,
      default: 0,
      min: 0,
    },

    variants: {
      type: [variantSchema],
      default: [],
    },

    details: {
      type: [String],
      default: [],
    },

    description: {
      type: String,
      required: true,
    },

    isNew: {
      type: Boolean,
      default: false,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
  },
  { timestamps: true }
);

/* 🔥 Important Indexes */
productSchema.index({ gender: 1, categorySlug: 1 });
productSchema.index({ slug: 1 });
productSchema.index({ "variants.color": 1 });
productSchema.index({ "variants.sizes.size": 1 });

export default mongoose.models.Product ||
  mongoose.model("Product", productSchema);