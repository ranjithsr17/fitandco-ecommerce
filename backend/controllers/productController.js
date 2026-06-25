import Product from "../models/Product.js";
import { successResponse, errorResponse } from "../utils/response.js";
import { sendNewsletter } from "../utils/sendNewsletter.js";

/* ================= NAV METADATA ================= */
export const getNavMetadata = async (req, res) => {
  try {
    const categories = await Product.distinct("categorySlug");
    const genders = await Product.distinct("gender");

    return successResponse(
      res,
      "Navigation metadata fetched successfully",
      { genders, categories }
    );
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= CREATE PRODUCT ================= */
export const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);

    await sendNewsletter(
      "🔥 New Product Drop – FIT & CO",
      `
      <h2>New Arrival at FIT & CO</h2>
      <p>${product.name} is now live.</p>
      <a href="${process.env.FRONTEND_URL || "http://localhost:3000"}/${product.gender}/${product.categorySlug}/${product.slug}">
        Shop Now
      </a>
      `
    );

    return successResponse(res, "Product created successfully", product, 201);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= GET PRODUCT BY ID ================= */
export const getProductById = async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return errorResponse(res, "Invalid MongoDB ID format", 400);
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return errorResponse(res, "Product not found", 404);
    }

    return successResponse(res, "Product fetched successfully", product);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= UPDATE PRODUCT ================= */
export const updateProduct = async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updatedProduct) {
      return errorResponse(res, "Product not found", 404);
    }

    return successResponse(res, "Product updated successfully", updatedProduct);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= DELETE PRODUCT ================= */
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return errorResponse(res, "Product not found", 404);
    }

    return successResponse(res, "Product deleted successfully");
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= SEARCH PRODUCTS ================= */
export const searchProducts = async (req, res) => {
  try {
    const {
      q,
      gender,
      price,
      sizes,
      colors,
      rating,
      sort,
      isNew,
    } = req.query;

    const filter = {};


    if (q) {
      filter.name = { $regex: q, $options: "i" };
    }

    if (gender) {
      filter.gender = gender;
    }

    if (price) {
      filter.price = { $lte: Number(price) };
    }

    if (sizes) {
      const sizeArray = sizes.split(",");
      filter["variants.sizes.size"] = { $in: sizeArray };
    }

    if (colors) {
      const colorArray = colors.split(",");
      filter["variants.color"] = { $in: colorArray };
    }

    if (rating !== undefined) {
      const numericRating = Number(rating);
      if (!isNaN(numericRating) && numericRating > 0) {
        filter.rating = { $gte: numericRating };
      }
    }

    let sortOption = { createdAt: -1 };

    if (sort === "price-low") sortOption = { price: 1 };
    if (sort === "price-high") sortOption = { price: -1 };
    if (sort === "rating") sortOption = { rating: -1 };
if (isNew !== undefined) {
  filter.isNew = isNew === "true";
}
    const products = await Product.find(filter).sort(sortOption);

    return successResponse(res, "Products searched successfully", products);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= GET ALL PRODUCTS ================= */
export const getAllProducts = async (req, res) => {
  try {
    const { gender, categorySlug, isNew } = req.query;
    const filter = {};

    if (gender) filter.gender = gender;
    if (categorySlug) filter.categorySlug = categorySlug;
      if (isNew === "true") {
  filter.isNew = true;
} else if (isNew === "false") {
  filter.isNew = false;
}

    const products = await Product.find(filter);

    return successResponse(res, "Products fetched successfully", products);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= GET PRODUCT BY SLUG ================= */
export const getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug });

    if (!product) {
      return errorResponse(res, "Product not found", 404);
    }

    return successResponse(res, "Product fetched successfully", product);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

