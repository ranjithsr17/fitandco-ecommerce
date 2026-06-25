'use client';

import { useEffect, useState } from "react";

import HeroSlider from "@/components/HeroSlider";
import NewArrivals from "@/components/NewArrivals";
import Categories from "@/components/Categories";

export default function MenPage() {

  const [banners, setBanners] = useState<string[]>([]);
  const [newArrivals, setNewArrivals] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  /* ---------------- FETCH MEN HOME DATA ---------------- */
useEffect(() => {
  let mounted = true;

  const fetchHomeData = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/home?section=men`
      );

      if (!res.ok) throw new Error("Failed to fetch home data");

      const result = await res.json();

      if (!mounted) return;

      setBanners(result.data?.banners || []);
      setNewArrivals(result.data?.newArrivals || []);

      const cats = result.data?.categories || [];

      const sortedCats = [...cats].sort((a, b) => {
        if (a.slug === "all") return 1;
        if (b.slug === "all") return -1;
        return 0;
      });

      setCategories(sortedCats);

    } catch (error) {
      console.error("Error fetching men home data:", error);
    } finally {
      if (mounted) setLoading(false);
    }
  };

  fetchHomeData();

  return () => {
    mounted = false;
  };
}, []);

 if (loading) {
  return (
    <main className="py-32 flex justify-center items-center">
      <div className="animate-pulse text-gray-400">
        Loading men's collection...
      </div>
    </main>
  );
}

  return (
  <main>

    <HeroSlider gender="men" />

    <NewArrivals products={newArrivals} />

    <Categories categories={categories} />

  </main>
);
}
