import Category from "../models/Category.js";
import { successResponse, errorResponse } from "../utils/response.js";

// ================= CREATE CATEGORY =================
export const createCategory = async (req, res) => {
  try {
    const category = await Category.create(req.body);
    return successResponse(res, "Category created successfully", category, 201);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ================= GET ALL CATEGORIES =================
export const getAllCategories = async (req, res) => {
  try {
    const { gender } = req.query;
    const filter = {};
    if (gender) filter.gender = gender;

    const categories = await Category.find(filter);
    return successResponse(res, "Categories fetched successfully", categories);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ================= GET CATEGORY BY ID =================
export const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return errorResponse(res, "Category not found", 404);
    }

    return successResponse(res, "Category fetched successfully", category);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ================= UPDATE CATEGORY =================
export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });

    if (!category) {
      return errorResponse(res, "Category not found", 404);
    }

    return successResponse(res, "Category updated successfully", category);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// ================= DELETE CATEGORY =================
export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);

    if (!category) {
      return errorResponse(res, "Category not found", 404);
    }

    return successResponse(res, "Category deleted successfully");
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};
