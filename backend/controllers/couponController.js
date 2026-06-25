import Coupon from "../models/Coupon.js";

// CREATE
export const createCoupon = async (req, res) => {
  try {
    const existing = await Coupon.findOne({
      code: req.body.code.toUpperCase(),
    });

    if (existing) {
      return res.json({
        success: false,
        message: "Coupon already exists",
      });
    }

    const coupon = await Coupon.create({
      ...req.body,
      code: req.body.code.toUpperCase(),
    });

    res.status(201).json({ success: true, coupon });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET ALL
export const getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find({
      isPublic: true, // 👈 only visible coupons
      isActive: true,
      expiryDate: { $gt: new Date() }, // not expired
    }).sort({ createdAt: -1 });

    res.json({ success: true, coupons });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE
export const updateCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return res.json({ success: false, message: "Coupon not found" });
    }

    Object.assign(coupon, req.body);

    await coupon.save();

    res.json({ success: true, coupon });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE
export const deleteCoupon = async (req, res) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Coupon deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const applyCoupon = async (req, res) => {
  try {
    const { code, cartTotal } = req.body;

    if (!code || !cartTotal) {
      return res.json({
        success: false,
        message: "Coupon code and cart total required",
      });
    }

    const coupon = await Coupon.findOne({
      code: { $regex: `^${code}$`, $options: "i" },
    });

    if (!coupon || !coupon.isActive) {
      return res.json({ success: false, message: "Invalid coupon" });
    }
const now = new Date();
if (coupon.expiryDate.getTime() < now.getTime()){
      return res.json({ success: false, message: "Coupon expired" });
    }

    if (!coupon.tiers || coupon.tiers.length === 0) {
      return res.json({
        success: false,
        message: "No discount available",
      });
    }

    const sortedTiers = [...coupon.tiers].sort(
      (a, b) => b.minAmount - a.minAmount
    );

    const bestTier = sortedTiers.find(
      (tier) => cartTotal >= tier.minAmount
    );

    if (!bestTier) {
      return res.json({
        success: false,
        message: "Order amount too low for this coupon",
      });
    }

    let discount = Math.round(
      (cartTotal * bestTier.discountPercent) / 100
    );

    if (coupon.maxDiscount) {
      discount = Math.min(discount, coupon.maxDiscount);
    }

    return res.json({
      success: true,
      code: coupon.code,
      discount,
      percent: bestTier.discountPercent,
      appliedTier: bestTier.minAmount,
      message: `You saved ₹${discount}`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};