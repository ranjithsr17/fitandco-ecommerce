  import mongoose from "mongoose";

  const orderSchema = mongoose.Schema(
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

    orderItems: [
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },

    variant: {
      color: { type: String, required: true },
      size: { type: String, required: true },
    },
  },
],


      address: {
        name: { type: String, required: true },
        phone: { type: String, required: true },
        address: { type: String, required: true },
        district: { type: String, required: true },
        state: { type: String, required: true },
        pincode: { type: String, required: true },
      },

      paymentMethod: {
        type: String,
        required: true,
      },

      totalPrice: {
        type: Number,
        required: true,
      },

      isPaid: {
        type: Boolean,
        default: false,
      },

      paidAt: Date,

      isDelivered: {
        type: Boolean,
        default: false,
      },

      deliveredAt: Date,

      status: {
        type: String,
        default: "Processing",
      },
    },
    {
      timestamps: true,
    }
  );

  const Order = mongoose.model("Order", orderSchema);

  export default Order;
