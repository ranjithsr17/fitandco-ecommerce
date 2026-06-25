"use client";

import Link from "next/link";
import { HeartOff, ArrowRight } from "lucide-react";
import ProductGrid from "@/components/ProductGrid";
import { useWishlist } from "@/context/WishlistContext";

export default function WishlistPage() {
  const { wishlist, loading } = useWishlist();

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <div className="flex justify-center items-center py-20">
          <div className="w-6 h-6 border-2 border-gray-200 border-t-black rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 space-y-12">
      <div className="text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Your Wishlist</h1>
      </div>

      {wishlist?.length === 0 ? (
        <div className="text-center py-20">
          <HeartOff size={40} className="mx-auto text-gray-400" />
          <p className="mt-4 text-gray-500">Nothing in your wishlist yet.</p>
          <Link
            href="/men"
            className="inline-flex items-center gap-2 mt-6 bg-black text-white px-6 py-3 rounded-full"
          >
            Start Exploring <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <ProductGrid products={wishlist || []} />
      )}
    </div>
  );
}
