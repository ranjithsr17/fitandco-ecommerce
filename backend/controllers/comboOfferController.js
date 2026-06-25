import ComboOffer from "../models/ComboOffer.js";
import { successResponse, errorResponse } from "../utils/response.js";

/* ── CREATE ── */
export const createComboOffer = async (req, res) => {
  try {
    const {
      title, buyQty, rewardType, getQty, flatDiscount,
      scope, applicableProducts, applicableCategories, expiryDate,
    } = req.body;

    if (!title || !buyQty || !rewardType || !expiryDate)
      return errorResponse(res, "title, buyQty, rewardType and expiryDate are required", 400);

    if (rewardType === "free_units" && (!getQty || getQty < 1))
      return errorResponse(res, "getQty must be ≥ 1 for free_units reward", 400);

    if (rewardType === "flat_off" && (!flatDiscount || flatDiscount < 1))
      return errorResponse(res, "flatDiscount must be ≥ 1 for flat_off reward", 400);

    if (scope === "products" && (!applicableProducts || applicableProducts.length === 0))
      return errorResponse(res, "Select at least one product for product-scoped offers", 400);

    if (scope === "categories" && (!applicableCategories || applicableCategories.length === 0))
      return errorResponse(res, "Select at least one category for category-scoped offers", 400);

    const offer = await ComboOffer.create({
      title, buyQty, rewardType,
      getQty:               rewardType === "free_units"  ? getQty       : 0,
      flatDiscount:         rewardType === "flat_off"    ? flatDiscount  : 0,
      scope:                scope || "store",
      applicableProducts:   scope === "products"   ? applicableProducts   : [],
      applicableCategories: scope === "categories" ? applicableCategories : [],
      expiryDate,
    });

    return successResponse(res, "Combo offer created", offer, 201);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

/* ── ADMIN: GET ALL ── */
export const getAllComboOffers = async (req, res) => {
  try {
    const offers = await ComboOffer.find()
      .populate("applicableProducts", "name slug")
      .sort({ createdAt: -1 });
    return successResponse(res, "Combo offers fetched", offers);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

/* ── PUBLIC: ACTIVE ONLY ── */
export const getActiveComboOffers = async (req, res) => {
  try {
    const offers = await ComboOffer.find({ isActive: true, expiryDate: { $gt: new Date() } })
      .populate("applicableProducts", "name slug")
      .sort({ createdAt: -1 });
    return successResponse(res, "Active combo offers", offers);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

/* ── UPDATE ── */
export const updateComboOffer = async (req, res) => {
  try {
    const offer = await ComboOffer.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    );
    if (!offer) return errorResponse(res, "Combo offer not found", 404);
    return successResponse(res, "Combo offer updated", offer);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

/* ── TOGGLE ACTIVE ── */
export const toggleComboOffer = async (req, res) => {
  try {
    const offer = await ComboOffer.findById(req.params.id);
    if (!offer) return errorResponse(res, "Combo offer not found", 404);
    offer.isActive = !offer.isActive;
    await offer.save();
    return successResponse(res, `Offer ${offer.isActive ? "activated" : "paused"}`, offer);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

/* ── DELETE ── */
export const deleteComboOffer = async (req, res) => {
  try {
    const offer = await ComboOffer.findByIdAndDelete(req.params.id);
    if (!offer) return errorResponse(res, "Combo offer not found", 404);
    return successResponse(res, "Combo offer deleted");
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};
