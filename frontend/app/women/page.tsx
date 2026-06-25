'use client';

import { useEffect, useState } from "react";

import HeroSlider from "@/components/HeroSlider";
import NewArrivals from "@/components/NewArrivals";
import Categories from "@/components/Categories";

export default function WomenPage() {

  const [newArrivals, setNewArrivals] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/home?section=women`
        );

        if (!res.ok) throw new Error("Failed to fetch women data");

        const result = await res.json();
        const homeData = result?.data || {};

        setNewArrivals(homeData.newArrivals || []);

        const cats = homeData.categories || [];

        const sortedCats = [...cats].sort((a, b) => {
          if (a.slug === "all") return 1;
          if (b.slug === "all") return -1;
          return 0;
        });

        setCategories(sortedCats);

      } catch (error) {
        console.error("Error fetching women page data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-neutral-500 animate-pulse font-medium">
          Loading women's collection...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <HeroSlider gender="women" />
      <NewArrivals products={newArrivals} />
      <Categories categories={categories} />
    </main>
  );
}