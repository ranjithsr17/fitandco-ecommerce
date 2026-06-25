import mongoose from "mongoose";

const helpQuerySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    subject: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    /* ================= STATUS ================= */
    status: {
      type: String,
      enum: ["Pending", "Solved"],
      default: "Pending",
    },

    /* ================= ADMIN REPLY ================= */
    adminReply: {
      type: String,
      default: "",
    },

    repliedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const HelpQuery = mongoose.model("HelpQuery", helpQuerySchema);

export default HelpQuery;
