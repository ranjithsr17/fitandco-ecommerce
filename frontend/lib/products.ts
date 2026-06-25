import { menData } from "@/data/men";
import { womenData } from "@/data/women";

/**
 * BACKEND-READY PRODUCT MAPPING
 * * We are adding a fallback for '_id' and ensuring the 'category' 
 * matches the slug format your backend routes will expect.
 */
export const allProducts = [
  ...menData.products.map(p => ({ 
    ...p, 
    _id: p._id || `m-${p.id}`, // Fallback ID for Mongo consistency
    gender: "men",
    // Ensure category is lowercase for URL routing consistency
    category: p.category?.toLowerCase() || "general" 
  })),
  ...womenData.products.map(p => ({ 
    ...p, 
    _id: p._id || `w-${p.id}`, 
    gender: "women",
    category: p.category?.toLowerCase() || "general"
  })),
];

/**
 * HELPER: Fetch product by slug or ID
 * Useful for the Product Details page before the API is fully wired.
 */
export const getProductBySlug = (slug: string) => {
  return allProducts.find(p => p.slug === slug || String(p.id) === slug);
};