import mongoose from "mongoose";

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    variant: {
      color: {
        type: String,
        required: true,
      },
      size: {
        type: String,
        required: true,
      },
    },

    quantity: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
    },
  },
  { timestamps: true }
);

// 🔥 Important: Prevent duplicate cart entries
cartSchema.index(
  { user: 1, product: 1, "variant.color": 1, "variant.size": 1 },
  { unique: true }
);

export default mongoose.model("Cart", cartSchema);