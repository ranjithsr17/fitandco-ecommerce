"use client";

import { useEffect, useState } from "react";

type Poster = {
  _id: string;
  imageUrl: string;
  targetGender: "men" | "women" | "unisex";
};

export default function HeroSlider({ gender }: { gender?: "men" | "women" }) {
  const [images, setImages] = useState<string[]>([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);

  const API = process.env.NEXT_PUBLIC_API_URL;

  /* ---------------- FETCH POSTERS ---------------- */
  useEffect(() => {
    let mounted = true;

    const fetchBanners = async () => {
      if (!API) return;

      try {
        const res = await fetch(`${API}/admin/posters`);
        const data = await res.json();

        const filteredImages = (data.posters || [])
          .filter(
            (p: Poster) =>
              !gender ||
              p.targetGender === gender ||
              p.targetGender === "unisex",
          )
          .map((p: Poster) => p.imageUrl);

        if (mounted) setImages(filteredImages);
      } catch (error) {
        console.error("Error loading banners:", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchBanners();

    return () => {
      mounted = false;
    };
  }, [gender, API]);

  /* ---------------- AUTO SLIDE ---------------- */
  useEffect(() => {
    if (images.length <= 1) return;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [images.length]);

  if (loading)
    return <div className="w-full h-[70vh] bg-gray-100 animate-pulse" />;

  if (images.length === 0) return null;

  return (
    <div className="relative w-full h-[50vh] sm:h-[55vh] md:h-[65vh] lg:h-[75vh] overflow-hidden group bg-slate-100">
      {/* IMAGES (crossfade) */}
      {images.map((src, index) => (
        <img
          key={src}
          src={src}
          alt="Hero Banner"
          loading={index === 0 ? "eager" : "lazy"}
          fetchPriority={index === 0 ? "high" : "auto"}
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out ${
            index === current ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}

      {/* OVERLAY */}
      <div className="absolute inset-0 bg-black/10" />

      {/* NAVIGATION ARROWS */}
      {images.length > 1 && (
        <>
          <button
            aria-label="Previous slide"
            onClick={() =>
              setCurrent(current === 0 ? images.length - 1 : current - 1)
            }
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 text-white bg-black/30 hover:bg-black/60 w-9 h-9 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition opacity-100 md:opacity-0 md:group-hover:opacity-100 backdrop-blur-sm"
          >
            ‹
          </button>

          <button
            aria-label="Next slide"
            onClick={() => setCurrent((current + 1) % images.length)}
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 text-white bg-black/30 hover:bg-black/60 w-9 h-9 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition opacity-100 md:opacity-0 md:group-hover:opacity-100 backdrop-blur-sm"
          >
            ›
          </button>
        </>
      )}

      {/* DOTS */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3">
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`transition-all duration-300 rounded-full ${
              index === current ? "bg-white w-8 h-2" : "bg-white/50 w-2 h-2"
            }`}
          />
        ))}
      </div>
    </div>
  );
}