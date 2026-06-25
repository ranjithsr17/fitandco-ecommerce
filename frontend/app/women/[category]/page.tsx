'use client';

import { useParams } from "next/navigation";
import { useState, useMemo, useEffect } from "react";

import CategoryHeader from "@/components/CategoryHeader";
import FilterBar from "@/components/FilterBar";
import Pagination from "@/components/Pagination";
import ProductGrid from "@/components/ProductGrid";

export default function WomenCategoryPage() {
  const params = useParams();
  const category = params?.category as string;

  const categoryName = useMemo(() => {
  if (!category) return "";
  return category.replace(/-/g, " ").toUpperCase();
}, [category]);

  /* ---------------- PRODUCTS STATE ---------------- */
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  /* ---------------- SORT STATE ---------------- */
  const [sortBy, setSortBy] = useState("recommended");

  /* ---------------- FILTER STATE ---------------- */
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [price, setPrice] = useState(Infinity);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [minRating, setMinRating] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
const productsPerPage = 9;

  /* ---------------- FETCH PRODUCTS ---------------- */
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/products?gender=women`
        );

        if (!res.ok) throw new Error("Failed to fetch products");

        const response = await res.json();
        // Handle new response format: { success, message, data }
        const products = response.data || (Array.isArray(response) ? response : []);
        setProducts(Array.isArray(products) ? products : []);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  /* ---------------- SCROLL TOP ---------------- */
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [category]);

  /* ---------------- FILTERING LOGIC ---------------- */
  const finalProducts = useMemo(() => {
    if (!category) return [];

    return products
      .filter(product => {

        const urlMatch =
          category.toLowerCase() === "all"
            ? true
            : product.categorySlug?.toLowerCase() === category.toLowerCase();

        const sizeMatch =
          selectedSizes.length === 0 ||
          product.variants?.some((variant: any) =>
            variant.sizes?.some((sizeObj: any) =>
              selectedSizes.includes(sizeObj.size),
            ),
          );

        const priceMatch = product.price <= price;

        const colorMatch =
          selectedColors.length === 0 ||
          product.variants?.some((variant: any) =>
            selectedColors.includes(variant.color),
          );

        const ratingMatch = product.rating >= minRating;

        return (
          urlMatch &&
          sizeMatch &&
          priceMatch &&
          colorMatch &&
          ratingMatch
        );
      })
      .sort((a, b) => {
  if (sortBy === "low-high") return a.price - b.price;

  if (sortBy === "high-low") return b.price - a.price;

  if (sortBy === "newest") {
    return (
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
    );
  }

  if (sortBy === "recommended") {
    return (
      (b.rating || 0) * 100 +
      (b.reviewCount || 0) -
      ((a.rating || 0) * 100 + (a.reviewCount || 0))
    );
  }

  return 0;
});
  }, [
    products,
    category,
    selectedSizes,
    price,
    selectedColors,
    minRating,
    sortBy
  ]);

  const paginatedProducts = useMemo(() => {
  const start = (currentPage - 1) * productsPerPage;
  return finalProducts.slice(start, start + productsPerPage);
}, [finalProducts, currentPage]);

const totalPages = Math.ceil(finalProducts.length / productsPerPage);

useEffect(() => {
  setCurrentPage(1);
}, [category, selectedSizes, price, selectedColors, minRating, sortBy]);
  /* ---------------- CLEAR FILTERS ---------------- */
  const clearFilters = () => {
    setSelectedSizes([]);
    setPrice(Infinity);
    setSelectedColors([]);
    setMinRating(0);
  };

  return (
    <main className="max-w-[1400px] mx-auto px-4 md:px-6 py-10 min-h-screen bg-[#FAF9F7]">

      <CategoryHeader
        gender="Women"
        category={categoryName}
        total={finalProducts.length}
      />

      <FilterBar
        selectedSizes={selectedSizes}
        setSelectedSizes={setSelectedSizes}
        price={price}
        setPrice={setPrice}
        selectedColors={selectedColors}
        setSelectedColors={setSelectedColors}
        minRating={minRating}
        setMinRating={setMinRating}
        sortBy={sortBy}
        setSortBy={setSortBy}
        clearFilters={clearFilters}
      />

      {/* PRODUCT LISTING */}
      <section className="mt-8">

        {loading ? (
          <div className="py-32 text-center text-neutral-400 text-sm font-bold uppercase tracking-widest">
            Loading products...
          </div>
        ) : finalProducts.length > 0 ? (
          <div className="stagger-fade">
            <ProductGrid products={paginatedProducts} />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 md:py-32 bg-white rounded-3xl border-2 border-dashed border-neutral-200">
            <div className="w-16 h-16 bg-neutral-50 shadow-sm rounded-full flex items-center justify-center mb-4">
              <span className="text-2xl">🔎</span>
            </div>

            <h3 className="text-lg font-black uppercase tracking-tight text-neutral-900">
              No matches found
            </h3>

            <p className="text-neutral-400 text-sm mt-1 max-w-[300px] text-center">
              We couldn't find any products in{" "}
              <strong className="text-neutral-600">{categoryName}</strong> matching your current filters.
            </p>

            <button
              onClick={clearFilters}
              className="mt-6 px-8 py-3 bg-black text-white text-[10px] font-black rounded-full hover:bg-neutral-800 transition-all uppercase tracking-[0.2em]"
            >
              Clear All Filters
            </button>
          </div>
        )}

      </section>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </main>
  );
}