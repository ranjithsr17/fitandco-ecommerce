import { menData } from "@/data/men";
import { womenData } from "@/data/women"; // ✅ Integrated

// ✅ BACKEND-READY PRODUCT MAPPING
export const allProducts = [
  ...menData.products.map(p => ({ ...p, gender: "men" })),
  ...womenData.products.map(p => ({ ...p, gender: "women" })),
];

export function searchProducts(query: string) {
  if (!query) return allProducts;

  const q = query.toLowerCase().trim();

  return allProducts.filter((product) => {
    // We check name, category, and gender to make search more intuitive
    const nameMatch = product.name.toLowerCase().includes(q);
    const categoryMatch = product.category?.toLowerCase().includes(q);
    const genderMatch = product.gender?.toLowerCase() === q;

    // We also check categorySlug if available
    const slugMatch = product.categorySlug?.toLowerCase().includes(q);

    return nameMatch || categoryMatch || genderMatch || slugMatch;
  });
}

/**
 * BACKEND NOTE:
 * When you move this to Express, your route will look like:
 * GET /api/products/search?q=shirt
 * * Your MongoDB query will look like:
 * Product.find({ $text: { $search: req.query.q } })
 */