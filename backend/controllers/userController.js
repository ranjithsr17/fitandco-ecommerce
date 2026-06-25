import { successResponse, errorResponse } from "../utils/response.js";
import User from "../models/User.js";
import Newsletter from "../models/newsletter.js";

// ================= GET USER PROFILE =================
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return errorResponse(res, "User not found", 404);
    }

    // Check if account is active before returning profile
    if (!user.isActive) {
      return errorResponse(res, "Account is deactivated", 403);
    }

    return successResponse(res, "User profile retrieved successfully", user);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ================= GET ALL USERS (ADMIN ONLY) =================
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "", role = "", status } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    if (role) {
      query.role = role;
    }

    if (status === "active") {
      query.isActive = true;
    } else if (status === "inactive") {
      query.isActive = false;
    }

    const total = await User.countDocuments(query);

    const users = await User.find(query)
      .select("-password")
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    // ⭐ Get newsletter subscribers
    const subscribers = await Newsletter.find().select("email");
    const subscriberEmails = new Set(
  subscribers.map((s) => s.email.toLowerCase())
);

    // ⭐ Attach subscription status
    const usersWithSubscription = users.map((u) => ({
      ...u.toObject(),
      isSubscribed: subscriberEmails.has(u.email.toLowerCase()),
    }));

    return successResponse(res, "Users retrieved successfully", {
      users: usersWithSubscription,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ================= UPDATE USER PROFILE =================
export const updateUserProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const updateData = {};

    // Only update fields if they are actually sent in the body
    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return errorResponse(res, "User not found", 404);
    }

    return successResponse(res, "Profile updated successfully", user);
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

// ================= UPDATE PREFERENCES =================
export const updatePreferences = async (req, res) => {
  try {
    const { emailNotifications, marketingSms } = req.body;

    // Use findByIdAndUpdate for a cleaner one-liner update
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        emailNotifications,
        marketingSms,
      },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return errorResponse(res, "User not found", 404);
    }

    return successResponse(res, "Preferences updated successfully", user);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ================= SOFT DELETE USER ACCOUNT =================
export const deleteUserAccount = async (req, res) => {
  try {
    // Set isActive to false and record the time of deactivation
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { 
        isActive: false,
        deactivatedAt: new Date(), 
      },
      { new: true }
    );

    if (!user) {
      return errorResponse(res, "User not found", 404);
    }

    // Return success. Frontend should clear local storage and redirect to home.
    return successResponse(res, "Account deactivated successfully");
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};