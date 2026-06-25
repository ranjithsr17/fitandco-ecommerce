'use client';

import { useState, useEffect } from "react";
import HeroSlider from "@/components/HeroSlider";
import NewArrivals from "@/components/NewArrivals";
import Categories from "@/components/Categories";

import { useSection } from "@/context/SectionContext";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { activeSection } = useSection();

  const [data, setData] = useState({
    banners: [],
    newArrivals: [],
    categories: []
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchHomeData = async () => {
      setLoading(true);

      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;
        const response = await fetch(`${apiUrl}/home?section=${activeSection}`);

        if (!response.ok) return;

        const result = await response.json();
        const homeData = result.data || result;

        if (isMounted) {
          setData({
            banners: homeData.banners || [],
            newArrivals: homeData.newArrivals || [],
            categories: homeData.categories || []
          });
        }

      } catch (error) {
        console.error("Failed to fetch home data:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchHomeData();

    return () => {
      isMounted = false;
    };
  }, [activeSection]);

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-neutral-200" size={48} />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-400">
          Tailoring your experience...
        </p>
      </div>
    );
  }

  return (
    <main className="animate-in fade-in duration-700">
      <HeroSlider gender={activeSection}/>
      <NewArrivals products={data.newArrivals} />
      <Categories categories={data.categories} />
    </main>
  );
}