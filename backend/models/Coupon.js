import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    // 🔥 TIER SYSTEM
    tiers: [
      {
        minAmount: {
          type: Number,
          required: true,
        },
        discountPercent: {
          type: Number,
          required: true,
        },
      },
    ],

    expiryDate: {
      type: Date,
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    // 🔥 NEW (IMPORTANT)
    isPublic: {
      type: Boolean,
      default: true, // visible in checkout UI
    },
  },
  { timestamps: true }
);

export default mongoose.model("Coupon", couponSchema);