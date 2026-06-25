"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Heart, Eye, Star } from "lucide-react";
import { useWishlist } from "@/context/WishlistContext";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";
import MyImage from "./MyImage";

interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  category: string;
  categorySlug: string;
  variants?: {
    color: string;
    images: string[];
    sizes?: { size: string; stock: number }[];
  }[];
  rating: number;
  gender?: "men" | "women" | string;
}

export default function ProductCard({
  product,
}: {
  product: Product | null | undefined;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const { user } = useAuth();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showToast } = useToast();

  const [isHovered, setIsHovered] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  const images = useMemo(() => {
    const firstVariant = product?.variants?.[0];
    const variantImages = firstVariant?.images?.filter(
      (img) => typeof img === "string" && img.trim() !== "",
    );
    return variantImages && variantImages.length > 0
      ? variantImages
      : ["/placeholder.png"];
  }, [product?.variants]);

  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (!isHovered || images.length <= 1) {
      setActiveImage(0);
      return;
    }
    const interval = setInterval(() => {
      setActiveImage((prev) => (prev + 1) % images.length);
    }, 1500);
    return () => clearInterval(interval);
  }, [isHovered, images.length]);

  const id = product?._id;

  const liked = useMemo(() => {
    return id && isInWishlist ? isInWishlist(id) : false;
  }, [id, isInWishlist]);

  if (!product || !product._id) return null;

  const handleNavigate = () => {
    if (!product.slug) return;
    if (product.gender && product.categorySlug) {
      router.push(`/${product.gender}/${product.categorySlug}/${product.slug}`);
    } else {
      router.push(`/accessories/${product.slug}`);
    }
  };

  return (
    <div
      className="relative group cursor-pointer bg-white w-full transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleNavigate}
    >
      {/* ==================== WISHLIST BUTTON ==================== */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          if (!user) {
            showToast("Sign in to save items");
            router.push(`/account/login?redirect=${pathname}`);
            return;
          }
          toggleWishlist(product._id);
        }}
        className="absolute top-2 right-2 sm:top-4 sm:right-4 z-30 p-1.5 sm:p-2.5 rounded-full bg-white shadow-md transition-all duration-300 hover:scale-110 active:scale-95 backdrop-blur-sm hover:shadow-lg"
        aria-label="Add to wishlist"
      >
        <Heart
          size={16}
          className={`sm:!w-5 sm:!h-5 transition-all duration-300 ${
            liked
              ? "fill-red-500 text-red-500"
              : "text-gray-400 group-hover:text-gray-600"
          }`}
        />
      </button>

      {/* ==================== PRODUCT IMAGE SECTION ==================== */}
      <div className="relative aspect-3/4 bg-gray-100 rounded-2xl overflow-hidden shadow-sm group-hover:shadow-lg transition-all duration-500">
        {/* Loading skeleton */}
        {imageLoading && (
          <div className="absolute inset-0 shimmer-loading z-10" />
        )}

        <MyImage
          src={images[activeImage]}
          alt={product.name || "Product"}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          onLoad={() => setImageLoading(false)}
        />

        {/* ==================== IMAGE COUNTER ==================== */}
        {images.length > 1 && (
          <div className="absolute top-4 left-4 z-20 bg-black/70 backdrop-blur-sm text-white px-2.5 py-1 rounded-full text-[11px] font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {activeImage + 1}/{images.length}
          </div>
        )}

        {/* ==================== HOVER OVERLAY ==================== */}
        <div
          className={`absolute inset-0 bg-black transition-all duration-300 flex items-end justify-center pb-4 ${
            isHovered ? "opacity-30" : "opacity-0 pointer-events-none"
          }`}
        />

        {/* ==================== VIEW PRODUCT BUTTON ==================== */}
        {isHovered && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNavigate();
            }}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 px-6 py-2.5 bg-white text-black font-bold text-sm rounded-lg transition-all duration-300 flex items-center gap-2 hover:bg-gray-100 active:scale-95 animate-fade-in-up"
          >
            <Eye size={16} />
            View Product
          </button>
        )}
      </div>

      {/* ==================== PRODUCT INFO ==================== */}
      <div className="mt-2 sm:mt-4 px-1 sm:px-2">
        {/* Category badge */}
        <p className="text-[9px] sm:text-[10px] font-bold text-red-500 uppercase tracking-widest mb-1">
          {product.category || "Uncategorized"}
        </p>

        {/* Name */}
        <h3 className="text-xs sm:text-sm font-bold text-neutral-900 line-clamp-2 mb-1 sm:mb-2">
          {product.name}
        </h3>

        {/* Price and rating row */}
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm sm:text-base font-black text-black">
            ₹{Number(product.price ?? 0).toLocaleString("en-IN")}
          </p>

          {/* Rating */}
          {product.rating > 0 && (
            <div className="flex items-center gap-1">
              <Star size={14} className="fill-yellow-400 text-yellow-400" />
              <span className="text-[11px] font-bold text-gray-600">
                {product.rating.toFixed(1)}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}