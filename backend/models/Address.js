import mongoose from "mongoose";

const addressSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: String,
    phone: String,
    address: String,
    city: String, 
    district: String,
    state: String,
    pincode: String,
  },
  { timestamps: true }
);

export default mongoose.model("Address", addressSchema);
