"use client";

import { useState, useEffect, useMemo } from "react";
import FilterBar from "@/components/FilterBar";
import ProductGrid from "@/components/ProductGrid";
import CategoryHeader from "@/components/CategoryHeader";

export default function NewArrivalsPage() {
  /* ---------------- PRODUCT STATE ---------------- */
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  /* ---------------- FILTER STATE ---------------- */
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [price, setPrice] = useState(Infinity);

  // Required for FiltersSidebar (even if not used here)
  const [gender] = useState("men");
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [minRating, setMinRating] = useState(0);

  /* ---------------- SORT STATE ---------------- */
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    const fetchNewArrivals = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/products?gender=${gender}&isNew=true`,
        );

        if (!res.ok) throw new Error("Failed to fetch new arrivals");

        const response = await res.json();
        setProducts(response.data || []);
      } catch (error) {
        console.error("Error fetching new arrivals:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchNewArrivals();
  }, [gender]); // ✅ IMPORTANT

  /* ---------------- FILTER PRODUCTS ---------------- */
  const filteredProducts = useMemo(() => {
    if (!Array.isArray(products)) return [];

    return products.filter((product) => {
      /* -------- SIZE MATCH -------- */
      const sizeMatch =
        selectedSizes.length === 0 ||
        product.variants?.some((variant: any) =>
          variant.sizes?.some((s: any) => selectedSizes.includes(s.size)),
        );

      /* -------- PRICE MATCH -------- */
      const priceMatch = Number(product.price) <= price;

      /* -------- COLOR MATCH -------- */
      const colorMatch =
        selectedColors.length === 0 ||
        product.variants?.some((variant: any) =>
          selectedColors.includes(variant.color),
        );

      /* -------- RATING MATCH -------- */
      const ratingMatch = Number(product.rating || 0) >= minRating;

      return sizeMatch && priceMatch && colorMatch && ratingMatch;
    });
  }, [products, selectedSizes, price, selectedColors, minRating]);

  /* ---------------- SORT PRODUCTS ---------------- */
  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      if (sortBy === "low-high") return a.price - b.price;
      if (sortBy === "high-low") return b.price - a.price;

      if (sortBy === "newest") {
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }

      return 0;
    });
  }, [filteredProducts, sortBy]);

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
        gender="Men"
        category="New Arrivals"
        total={sortedProducts.length}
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

      {/* PRODUCTS */}
      <section className="mt-8">
        {loading ? (
          <div className="py-32 text-center text-neutral-400 text-sm font-bold uppercase tracking-widest">
            Loading new arrivals...
          </div>
        ) : sortedProducts.length > 0 ? (
          <div className="stagger-fade">
            <ProductGrid products={sortedProducts} />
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
              We couldn't find any new arrivals matching your filters.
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
    </main>
  );
}