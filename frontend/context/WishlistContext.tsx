"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

/* ================= PRODUCT TYPE ================= */

export type WishlistProduct = {
  _id: string;
  name: string;
  slug: string;
  price: number;
  images: string[];
  category: string;
  categorySlug: string;
  inventory: { size: string; stock: number }[];
  rating: number;
  gender: "men" | "women";
};

type WishlistContextType = {
  wishlist: WishlistProduct[];
  toggleWishlist: (productId: string) => Promise<void>;
  isInWishlist: (id: string) => boolean;
  loading: boolean;
  refreshWishlist: () => Promise<void>;
};

const WishlistContext = createContext<WishlistContextType | null>(null);
const API = process.env.NEXT_PUBLIC_API_URL;

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<WishlistProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const { token } = useAuth();
  const { showToast } = useToast();

  /* ================= FETCH ================= */

  const refreshWishlist = useCallback(async () => {
    if (!token) {
      setWishlist([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${API}/wishlist`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to fetch wishlist");

      const response = await res.json();
      const wishlistItems = response.data || [];

      // Backend already returns full Product[]
      setWishlist(
  Array.isArray(wishlistItems)
    ? wishlistItems.filter((item) => item && item._id)
    : []
);
    } catch (error) {
      console.error("Wishlist fetch error:", error);
      setWishlist([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  /* ================= RELOAD WHEN TOKEN CHANGES ================= */

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  /* ================= TOGGLE ================= */

  const toggleWishlist = async (productId: string) => {
    if (!token) {
      showToast("Please login to use wishlist", "info");
      return;
    }

    const isAlready = wishlist.some((p) => p._id === productId);

    // Optimistic update
    if (isAlready) {
      setWishlist((prev) => prev.filter((p) => p._id !== productId));
    }

    try {
      const res = await fetch(`${API}/wishlist/${productId}`, {
        method: isAlready ? "DELETE" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Wishlist update failed");

      // Refresh to get accurate product data
      await refreshWishlist();
    } catch (error) {
      console.error("Wishlist toggle error:", error);
      showToast("Something went wrong", "error");
      await refreshWishlist();
    }
  };

  /* ================= CHECK ================= */

  const isInWishlist = (id: string) => {
    return wishlist.some((p) => p._id === id);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        toggleWishlist,
        isInWishlist,
        loading,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used inside WishlistProvider");
  }
  return ctx;
}