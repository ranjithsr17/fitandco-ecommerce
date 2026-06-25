import mongoose from "mongoose";

const comboOfferSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },

    buyQty: { type: Number, required: true, min: 1 },

    rewardType: {
      type: String,
      required: true,
      enum: ["free_units", "flat_off"],
    },
    getQty:       { type: Number, default: 0 },
    flatDiscount: { type: Number, default: 0 },

    // "store" | "products" | "categories"
    scope: {
      type: String,
      required: true,
      enum: ["store", "products", "categories"],
      default: "store",
    },

    applicableProducts: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    ],

    // stored as category slugs (e.g. ["t-shirts", "jeans"])
    applicableCategories: [
      { type: String, trim: true, lowercase: true },
    ],

    isActive:   { type: Boolean, default: true },
    expiryDate: { type: Date, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("ComboOffer", comboOfferSchema);
