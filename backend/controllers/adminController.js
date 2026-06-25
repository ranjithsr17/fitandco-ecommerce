import { successResponse, errorResponse } from "../utils/response.js";
import User from "../models/User.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Category from "../models/Category.js";
import Poster from "../models/Poster.js"; // ✅ Added this

// ================= DASHBOARD =================
export const getDashboard = async (req, res) => {
  try {
    // Fetch all counts in parallel for better performance
    const [
      totalUsers,
      totalProducts,
      totalOrders,
      totalCategories,
      totalPosters, // ✅ Added this
      pendingOrders,
      lowStockProducts
    ] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Category.countDocuments(),
      Poster.countDocuments(), // ✅ Added this
      Order.countDocuments({ status: "Pending" }),
      Product.countDocuments({ stock: { $lt: 10 } }),
    ]);

    // Optimized revenue calculation
    const revenueData = await Order.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: "$totalPrice" },
        },
      },
    ]);

    const totalRevenue = revenueData.length > 0 ? revenueData[0].total : 0;

    // Monthly revenue calculation
    const monthlyRevenueData = await Order.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          revenue: { $sum: "$totalPrice" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      {
        $project: {
          month: {
            $dateToString: {
              format: "%B",
              date: {
                $dateFromParts: {
                  year: "$_id.year",
                  month: "$_id.month",
                  day: 1,
                },
              },
            },
          },
          revenue: 1,
          _id: 0,
        },
      },
    ]);

    const dashboardData = {
      totalUsers,
      totalProducts,
      totalOrders,
      totalCategories,
      totalPosters, // ✅ Now sent to frontend
      totalRevenue,
      pendingOrders,
      lowStockProducts,
      monthlyRevenue: monthlyRevenueData,
    };

    return successResponse(res, "Dashboard data retrieved successfully", dashboardData);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};



// ================= PRODUCTS =================
export const getAdminProducts = async (req, res) => {
  try {
    const products = await Product.find();
    return successResponse(res, "Products retrieved successfully", products);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const getAdminProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return errorResponse(res, "Product not found", 404);
    }
    return successResponse(res, "Product retrieved successfully", product);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const createAdminProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    return successResponse(res, "Product created successfully", product, 201);
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export const updateAdminProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      return errorResponse(res, "Product not found", 404);
    }
    return successResponse(res, "Product updated successfully", product);
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export const deleteAdminProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return errorResponse(res, "Product not found", 404);
    }
    return successResponse(res, "Product deleted successfully", null);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ================= ORDERS =================
export const getAdminOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate("user").populate("address");
    return successResponse(res, "Orders retrieved successfully", orders);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const getAdminOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user")
      .populate("address");
    if (!order) {
      return errorResponse(res, "Order not found", 404);
    }
    return successResponse(res, "Order retrieved successfully", order);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const updateAdminOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate("user").populate("address");
    if (!order) {
      return errorResponse(res, "Order not found", 404);
    }
    return successResponse(res, "Order status updated successfully", order);
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export const deleteAdminOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) {
      return errorResponse(res, "Order not found", 404);
    }
    return successResponse(res, "Order deleted successfully", null);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ================= USERS (ADMIN VIEW) =================
export const getAdminUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    return successResponse(res, "Users retrieved successfully", users);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const getAdminUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return errorResponse(res, "User not found", 404);
    }
    return successResponse(res, "User retrieved successfully", user);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const blockAdminUser = async (req, res) => {
  try {
    const { blocked } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { blocked },
      { new: true }
    ).select("-password");
    if (!user) {
      return errorResponse(res, "User not found", 404);
    }
    return successResponse(
      res,
      `User ${blocked ? "blocked" : "unblocked"} successfully`,
      user
    );
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export const deleteAdminUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return errorResponse(res, "User not found", 404);
    }
    return successResponse(res, "User deleted successfully", null);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ================= ANALYTICS =================
export const getMonthlySalesAnalytics = async (req, res) => {
  try {
    const monthlyData = await Order.aggregate([
      {
        $group: {
          _id: { month: { $month: "$createdAt" }, year: { $year: "$createdAt" } },
          total: { $sum: "$totalPrice" },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);

    return successResponse(
      res,
      "Monthly sales analytics retrieved successfully",
      monthlyData
    );
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ================= CATEGORIES (ADMIN) =================
export const getAdminCategories = async (req, res) => {
  try {
    const categories = await Category.find();
    return successResponse(
      res,
      "Categories retrieved successfully",
      categories
    );
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const getAdminCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return errorResponse(res, "Category not found", 404);
    }
    return successResponse(res, "Category retrieved successfully", category);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

export const createAdminCategory = async (req, res) => {
  try {
    const category = await Category.create(req.body);
    return successResponse(res, "Category created successfully", category, 201);
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export const updateAdminCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!category) {
      return errorResponse(res, "Category not found", 404);
    }
    return successResponse(res, "Category updated successfully", category);
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

export const deleteAdminCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return errorResponse(res, "Category not found", 404);
    }
    return successResponse(res, "Category deleted successfully", null);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};
