import Address from "../models/Address.js";
import { successResponse, errorResponse } from "../utils/response.js";

// ================= CREATE ADDRESS =================
export const createAddress = async (req, res) => {
  try {
    const address = await Address.create({
      user: req.user._id,
      ...req.body,
    });

    return successResponse(res, "Address created successfully", address, 201);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ================= GET USER ADDRESSES =================
export const getUserAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({ user: req.user._id });
    return successResponse(res, "Addresses fetched successfully", addresses);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ================= UPDATE ADDRESS =================
export const updateAddress = async (req, res) => {
  try {
    const address = await Address.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );

    if (!address) {
      return errorResponse(res, "Address not found", 404);
    }

    return successResponse(res, "Address updated successfully", address);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ================= DELETE ADDRESS =================
export const deleteAddress = async (req, res) => {
  try {
    const address = await Address.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!address) {
      return errorResponse(res, "Address not found", 404);
    }

    return successResponse(res, "Address deleted successfully");
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};
