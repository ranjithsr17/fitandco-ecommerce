import { successResponse, errorResponse } from "../utils/response.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";

// ================= GET HOME PAGE DATA =================
export const getHomeData = async (req, res) => {
  try {
    const { section = "men" } = req.query;
    const gender = section.toLowerCase();

    const newArrivals = await Product.find({ gender })
  .sort({ createdAt: -1 })
  .limit(8);

    const categories = await Category.find({ gender });

    const homeData = {
      banners: [
        `/banners/${gender}-1.jpg`,
        `/banners/${gender}-2.jpg`,
      ],
      newArrivals,
      categories,
    };

    return successResponse(res, "Home data retrieved successfully", homeData);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};
