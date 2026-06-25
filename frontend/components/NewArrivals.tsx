"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "./ProductCard";

export type Product = {
  _id: string;
  name: string;
  slug: string;
  category: string;
  categorySlug: string;
  price: number;
  images: string[];
  inventory: { size: string; stock: number }[];
  rating: number;
  gender: "men" | "women";
  isNew?: boolean;
};

export default function NewArrivals({ products }: { products: Product[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const newProducts = (products || []).filter((p) => p.isNew);

  if (newProducts.length === 0) return null;

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;

    const container = scrollRef.current;
    const scrollAmount = container.clientWidth * 0.9; // smoother scroll distance

    container.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <section className="max-w-350 mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8 relative group">
      <h2 className="text-left md:text-center text-[22px] font-semibold tracking-[0.2em] mb-12 uppercase">
        New Arrivals
      </h2>

      {/* ARROWS */}
      {newProducts.length > 4 && (
        <>
          <button
            onClick={() => scroll("left")}
            className="absolute left-0 md:left-2 top-1/2 -translate-y-1/2 z-10 bg-white/90 p-3 rounded-full shadow-lg hover:bg-white hover:scale-110 transition-all opacity-0 group-hover:opacity-100 hidden md:block"
          >
            <ChevronLeft size={24} className="text-gray-800" />
          </button>

          <button
            onClick={() => scroll("right")}
            className="absolute right-0 md:right-2 top-1/2 -translate-y-1/2 z-10 bg-white/90 p-3 rounded-full shadow-lg hover:bg-white hover:scale-110 transition-all opacity-0 group-hover:opacity-100 hidden md:block"
          >
            <ChevronRight size={24} className="text-gray-800" />
          </button>
        </>
      )}

      {/* SCROLL CONTAINER */}
      <div
        ref={scrollRef}
        className="flex gap-4 sm:gap-5 md:gap-8 overflow-x-auto scroll-smooth snap-x snap-mandatory"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {newProducts.map((product) => (
          <div
            key={product._id}
            className="
              snap-start
              shrink-0
              w-[90%]
              sm:w-[48%]
              md:w-[32%]
              lg:w-[23%]
            "
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}