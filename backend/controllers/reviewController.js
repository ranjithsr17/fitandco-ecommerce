import Review from "../models/Review.js";
import Product from "../models/Product.js";
import mongoose from "mongoose";

/* =========================================
   HELPER: Find product by Slug OR ID
========================================= */
const findProduct = async (identifier) => {
  const query = [{ slug: identifier }];

  if (mongoose.isValidObjectId(identifier)) {
    query.push({ _id: identifier });
  }

  return await Product.findOne({ $or: query });
};

/* =========================================
   HELPER: Recalculate Product Rating
========================================= */
const recalculateProductRating = async (productId) => {
  const stats = await Review.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(productId),
      },
    },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    return {
      rating: Number(stats[0].avgRating.toFixed(1)),
      numReviews: stats[0].totalReviews,
    };
  }

  return { rating: 0, numReviews: 0 };
};

/* =========================================
   CREATE REVIEW
========================================= */
export const createProductReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    const product = await findProduct(req.params.slug || req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const alreadyReviewed = await Review.findOne({
      product: product._id,
      user: req.user._id,
    });

    if (alreadyReviewed) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this product",
      });
    }

    const review = await Review.create({
      product: product._id,
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment,
    });

    await review.populate("user", "name");

    const updatedStats = await recalculateProductRating(product._id);
    product.rating = updatedStats.rating;
    product.numReviews = updatedStats.numReviews;
    await product.save();

    res.status(201).json({
      success: true,
      data: review,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* =========================================
   GET REVIEWS
========================================= */
export const getProductReviews = async (req, res) => {
  try {
    const product = await findProduct(req.params.slug || req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const reviews = await Review.find({ product: product._id })
      .sort({ createdAt: -1 })
      .populate("user", "name");

    res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* =========================================
   UPDATE REVIEW
========================================= */
export const updateProductReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    const product = await findProduct(req.params.slug || req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const review = await Review.findOne({
      product: product._id,
      user: req.user._id,
    });

    if (!review) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own review",
      });
    }

    review.rating = Number(rating);
    review.comment = comment;
    await review.save();

    await review.populate("user", "name");

    const updatedStats = await recalculateProductRating(product._id);
    product.rating = updatedStats.rating;
    product.numReviews = updatedStats.numReviews;
    await product.save();

    res.status(200).json({
      success: true,
      data: review,
      message: "Review updated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* =========================================
   DELETE REVIEW
========================================= */
export const deleteProductReview = async (req, res) => {
  try {
    const product = await findProduct(req.params.slug || req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const review = await Review.findOne({
      product: product._id,
      user: req.user._id,
    });

    if (!review) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own review",
      });
    }

    await review.deleteOne();

    const updatedStats = await recalculateProductRating(product._id);
    product.rating = updatedStats.rating;
    product.numReviews = updatedStats.numReviews;
    await product.save();

    res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};