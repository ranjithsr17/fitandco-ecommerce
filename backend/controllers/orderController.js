import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import Coupon from "../models/Coupon.js";
import { sendEmail } from "../utils/sendEmail.js";
import { successResponse, errorResponse } from "../utils/response.js";

/* ================= ORDER STATUS FLOW ================= */

const ORDER_FLOW = [
  "Order Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

/* ================= PRICING HELPERS ================= */

const FREE_DELIVERY_THRESHOLD = 999;
const DELIVERY_FEE = 49;

const getDiscount = async (couponCode, subtotal) => {
  if (!couponCode) return 0;

  const coupon = await Coupon.findOne({
    code: { $regex: `^${couponCode}$`, $options: "i" },
  });

  if (!coupon || !coupon.isActive) return 0;

  if (coupon.expiryDate && coupon.expiryDate.getTime() < Date.now()) return 0;

  if (!coupon.tiers || coupon.tiers.length === 0) return 0;

  const sortedTiers = [...coupon.tiers].sort((a, b) => b.minAmount - a.minAmount);
  const bestTier = sortedTiers.find((tier) => subtotal >= tier.minAmount);

  if (!bestTier) return 0;

  let discount = Math.round((subtotal * bestTier.discountPercent) / 100);

  if (coupon.maxDiscount) {
    discount = Math.min(discount, coupon.maxDiscount);
  }

  return discount;
};

/* ================= CREATE ORDER ================= */

export const createOrder = async (req, res) => {
  try {
    const { orderItems, address, paymentMethod, couponCode } = req.body;

    if (!orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
      return errorResponse(res, "No order items", 400);
    }

    /* ===== Verify each item against the database ===== */
    /* Never trust client-supplied prices or totals — always   */
    /* re-derive them from the product record so a tampered     */
    /* request can't place an order for less than the real cost */

    const verifiedOrderItems = [];

    for (const item of orderItems) {
      const product = await Product.findById(item.product);

      if (!product) {
        return errorResponse(res, "Product not found", 404);
      }

      const selectedVariant = product.variants.find(
        (v) =>
          v.color.toLowerCase() ===
          String(item.variant?.color).toLowerCase()
      );

      if (!selectedVariant) {
        return errorResponse(res, "Variant color not found", 400);
      }

      const selectedSize = selectedVariant.sizes.find(
        (s) =>
          s.size.toLowerCase() ===
          String(item.variant?.size).toLowerCase()
      );

      if (!selectedSize) {
        return errorResponse(res, "Variant size not found", 400);
      }

      if (selectedSize.stock < item.quantity) {
        return errorResponse(
          res,
          `Insufficient stock for ${product.name}`,
          400
        );
      }

      // COD orders deduct stock immediately, same as before
      if (paymentMethod?.toLowerCase() === "cod") {
        selectedSize.stock -= item.quantity;
        await product.save();
      }

      verifiedOrderItems.push({
        product: product._id,
        name: product.name,
        image: item.image || selectedVariant.images?.[0] || "",
        price: product.price, // ✅ real price from DB, not client
        quantity: item.quantity,
        variant: {
          color: item.variant.color,
          size: item.variant.size,
        },
      });
    }

    /* ===== Recompute totals server-side ===== */

    const subtotal = verifiedOrderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    const discount = await getDiscount(couponCode, subtotal);

    const totalPrice = Math.max(subtotal + deliveryFee - discount, 0);

    /* ===== Create Order ===== */

    const order = await Order.create({
      user: req.user._id,
      orderItems: verifiedOrderItems,
      address,
      paymentMethod,
      totalPrice,
      isPaid: false,
      paidAt: null,
      isDelivered: false,
      status: "Order Confirmed",
    });

    /* ===== Send Order Confirmation Email ===== */

    const user = await User.findById(req.user._id);

    if (user?.emailNotifications) {
      try {
        await sendEmail({
          to: user.email,
          subject: "Order Confirmed – FIT & CO",
          html: `
            <h2>Order Confirmed</h2>
            <p>Your order has been placed successfully.</p>
            <p><strong>Order ID:</strong> ${order._id}</p>
            <p>Total: ₹${order.totalPrice}</p>
            <a href="${process.env.FRONTEND_URL || "http://localhost:3000"}/account/orders">
              Track your order
            </a>
          `,
        });
      } catch (emailError) {
        console.error("Order confirmation email failed:", emailError);
      }
    }

    return successResponse(res, "Order created successfully", order, 201);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= UPDATE ORDER PAYMENT ================= */

export const updateOrderPayment = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return errorResponse(res, "Invalid order ID", 400);
    }

    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!order) {
      return errorResponse(res, "Order not found", 404);
    }

    if (order.isPaid) {
      return errorResponse(res, "Order already paid", 400);
    }

    for (const item of order.orderItems) {
      const product = await Product.findById(item.product);

      if (!product) {
        return errorResponse(res, "Product not found", 404);
      }

      const selectedVariant = product.variants.find(
        (v) =>
          v.color.toLowerCase() ===
          String(item.variant.color).toLowerCase()
      );

      const selectedSize = selectedVariant?.sizes.find(
        (s) =>
          s.size.toLowerCase() ===
          String(item.variant.size).toLowerCase()
      );

      if (!selectedSize || selectedSize.stock < item.quantity) {
        return errorResponse(res, "Insufficient stock", 400);
      }

      selectedSize.stock -= item.quantity;
      await product.save();
    }

    order.isPaid = true;
    order.paidAt = Date.now();
    await order.save();

    return successResponse(
      res,
      "Order paid successfully and stock updated",
      order
    );
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= GET USER ORDERS ================= */

export const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    return successResponse(res, "User orders fetched successfully", orders);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= GET ORDER BY ID ================= */

export const getOrderById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return errorResponse(res, "Invalid order ID", 400);
    }

    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    })
      .populate("user", "name email")
      .populate("orderItems.product", "name price slug");

    if (!order) {
      return errorResponse(res, "Order not found", 404);
    }

    return successResponse(res, "Order fetched successfully", order);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= CANCEL ORDER ================= */

export const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!order) {
      return errorResponse(res, "Order not found", 404);
    }

    if (
      order.status === "Shipped" ||
      order.status === "Out for Delivery" ||
      order.status === "Delivered"
    ) {
      return errorResponse(
        res,
        "Order cannot be cancelled after shipping",
        400
      );
    }

    order.status = "Cancelled";
    await order.save();

    return successResponse(res, "Order cancelled successfully", order);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= ADMIN UPDATE ORDER STATUS ================= */

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return errorResponse(res, "Order not found", 404);
    }

    order.status = status;

    if (status === "Delivered") {
      order.isDelivered = true;
    }

    await order.save();

    /* ===== Send status update email ===== */

    const user = await User.findById(order.user);

    if (user?.emailNotifications) {
      try {
        await sendEmail({
          to: user.email,
          subject: `Order Update – ${status}`,
          html: `
            <h2>Your order status changed</h2>
            <p><strong>Order ID:</strong> ${order._id}</p>
            <p>Status: <strong>${status}</strong></p>
            <a href="${process.env.FRONTEND_URL || "http://localhost:3000"}/account/orders">
              View Order
            </a>
          `,
        });
      } catch (emailError) {
        console.error("Order status email failed:", emailError);
      }
    }

    return successResponse(res, "Order status updated", order);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= ADMIN GET ALL ORDERS ================= */

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return successResponse(res, "Orders fetched successfully", orders);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};