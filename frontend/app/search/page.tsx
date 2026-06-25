"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, useTransition, useMemo } from "react";

import ProductGrid from "@/components/ProductGrid";
import FilterBar from "@/components/FilterBar";
import Pagination from "@/components/Pagination";

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 9;

  /* ---------------- URL PARAMS ---------------- */

  const query = searchParams.get("q") || "";
  const priceParam = searchParams.get("price");
  const price = priceParam !== null ? Number(priceParam) : Infinity;
  const sortBy = searchParams.get("sort") || "newest";
  const gender = searchParams.get("gender") || "";
  const ratingParam = searchParams.get("rating");
  const minRating = ratingParam !== null ? Number(ratingParam) : 0;

  const sizes = searchParams.get("sizes")?.split(",").filter(Boolean) || [];
  const colors = searchParams.get("colors")?.split(",").filter(Boolean) || [];

  /* ---------------- FETCH FROM BACKEND ---------------- */

 useEffect(() => {
  const fetchProducts = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams(searchParams.toString());

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/products/search?${params.toString()}`
      );

      const response = await res.json();
      const products =
        response.data || (Array.isArray(response) ? response : []);

      setProducts(Array.isArray(products) ? products : []);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
    }
  };

  fetchProducts();
}, [searchParams]);

/* RESET PAGE WHEN FILTERS CHANGE */
useEffect(() => {
  setCurrentPage(1);
}, [searchParams]);

  useEffect(() => {
  window.scrollTo({ top: 0, behavior: "smooth" });
}, [currentPage]);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * productsPerPage;
    return products.slice(start, start + productsPerPage);
  }, [products, currentPage, productsPerPage]);

  const totalPages = Math.ceil(products.length / productsPerPage);
  /* ---------------- URL UPDATE HELPERS ---------------- */

  const updateParam = (key: string, value?: string) => {
    const params = new URLSearchParams(searchParams.toString());

    // remove param if:
    // - undefined
    // - empty string
    // - rating is "0"
    if (
      value === undefined ||
      value === "" ||
      (key === "rating" && value === "0") ||
      (key === "price" && (value === "Infinity" || value === "5000"))
    ) {
      params.delete(key);
    } else {
      params.set(key, value);
    }

    startTransition(() => {
      router.push(`/search?${params.toString()}`, { scroll: false });
    });
  };

  const clearFilters = () => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);

    router.push(`/search?${params.toString()}`, { scroll: false });
  };

  return (
    <main className="max-w-[1400px] mx-auto px-4 md:px-6 py-8">
      <div className="pb-6">
        <p className="text-xs font-semibold tracking-[0.25em] uppercase text-neutral-600 mb-5">
          Home
          <span className="mx-2 text-neutral-400">/</span>
          All
          <span className="mx-2 text-neutral-400">/</span>
          <span className="text-black">{query || "Search"}</span>
        </p>

        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-[-0.04em] uppercase leading-none text-black">
            {query || "Search"}
          </h1>

          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-red-500">
              {String(products.length).padStart(2, "0")}
            </span>
            <span className="text-xs font-bold uppercase tracking-widest text-neutral-400">
              {products.length === 1 ? "Item" : "Items"}
            </span>
          </div>
        </div>
      </div>

      <FilterBar
        selectedSizes={sizes}
        setSelectedSizes={(arr) => updateParam("sizes", arr.join(","))}
        price={price}
        setPrice={(value) => updateParam("price", String(value))}
        selectedColors={colors}
        setSelectedColors={(arr) => updateParam("colors", arr.join(","))}
        minRating={minRating}
        setMinRating={(value) => updateParam("rating", String(value))}
        sortBy={sortBy}
        setSortBy={(value) => updateParam("sort", value)}
        clearFilters={clearFilters}
      />

      {/* RESULTS */}
      <section
        className={`mt-8 transition-opacity duration-200 ${
          isPending ? "opacity-40" : "opacity-100"
        }`}
      >
        {loading ? (
          <div className="py-32 text-center text-neutral-400 text-sm font-bold uppercase tracking-widest">
            Searching products...
          </div>
        ) : products.length > 0 ? (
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
              No {gender || ""} results for "{query}"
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

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </main>
  );
}