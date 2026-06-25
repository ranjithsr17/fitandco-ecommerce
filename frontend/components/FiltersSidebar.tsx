"use client";

import React from "react";
import { Star, Check, RotateCcw } from "lucide-react";

type Props = {
  query?: string;

  gender?: string;
  setGender: (value: string) => void;

  selectedSizes?: string[];
  setSelectedSizes: (value: string[]) => void;
  availableSizes?: string[];

  price?: number;
  setPrice: (value: number) => void;
  maxPrice?: number;

  selectedColors?: string[];
  setSelectedColors: (value: string[]) => void;
  availableColors?: { name: string; hex: string }[];

  minRating?: number;
  setMinRating: (value: number) => void;

  clearFilters: () => void;
};

export default function FiltersSidebar({
  query = "",

  gender = "",
  setGender,

  selectedSizes = [],
  setSelectedSizes,
  availableSizes = ["S", "M", "L", "XL", "XXL"],

  price = 5000,
  setPrice,
  maxPrice = 5000,

  selectedColors = [],
  setSelectedColors,
  availableColors = [
    { name: "Black", hex: "#000000" },
    { name: "White", hex: "#ffffff" },
    { name: "Blue", hex: "#1e40af" },
    { name: "Beige", hex: "#d6d3d1" },
  ],

  minRating = 0,
  setMinRating,

  clearFilters,
}: Props) {

  /* TOGGLE HELPER */
  const toggle = (
    list: string[],
    setList: (value: string[]) => void,
    item: string
  ) => {
    const updated = list.includes(item)
      ? list.filter((i) => i !== item)
      : [...list, item];

    setList(updated);
  };

  const safeMaxPrice = Math.max(maxPrice ?? 5000, 500);
  const safePrice = Math.min(price ?? 5000, safeMaxPrice);

  return (
    <aside className="relative z-30 w-full lg:w-72 bg-white p-7 rounded-3xl border border-neutral-200 lg:sticky lg:top-28 h-fit">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-7 pb-5 border-b border-neutral-100">
        <h3 className="font-black text-xs tracking-[0.25em]">FILTERS</h3>

        <button
          type="button"
          onClick={clearFilters}
          className="flex items-center gap-1.5 text-[10px] font-bold text-neutral-400 hover:text-red-500 transition-colors uppercase tracking-widest"
        >
          <RotateCcw size={12} /> Reset
        </button>
      </div>

      {/* GENDER */}
      {query && (
        <div className="mb-8 pb-8 border-b border-neutral-100">
          <p className="text-[10px] font-black uppercase text-neutral-400 tracking-[0.25em] mb-4">
            Gender
          </p>

          <div className="flex flex-col gap-2">
            {["men", "women"].map((g) => {
              const isActive = gender === g;

              return (
                <button
                  type="button"
                  key={g}
                  onClick={() => setGender(isActive ? "" : g)}
                  className={`flex items-center justify-between py-2.5 px-4 text-xs font-bold border rounded-xl transition-all ${
                    isActive
                      ? "bg-black text-white border-black"
                      : "bg-white text-neutral-500 border-neutral-200 hover:border-black"
                  }`}
                >
                  <span className="capitalize">{g}</span>
                  {isActive && <Check size={14} />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* PRICE */}
      <div className="mb-8 pb-8 border-b border-neutral-100">
        <div className="flex justify-between items-end mb-4">
          <p className="text-[10px] font-black uppercase text-neutral-400 tracking-[0.25em]">
            Max Price
          </p>

          <span className="text-base font-black text-red-500">₹{safePrice}</span>
        </div>

        <input
          type="range"
          min={500}
          max={safeMaxPrice}
          step={100}
          value={safePrice}
          onChange={(e) => setPrice(Number(e.target.value))}
          className="w-full accent-red-500 cursor-pointer mt-2"
          aria-label="Maximum price filter"
        />
      </div>

      {/* COLORS */}
      <div className="mb-8 pb-8 border-b border-neutral-100">
        <p className="text-[10px] font-black uppercase text-neutral-400 tracking-[0.25em] mb-4">
          Colors
        </p>

        <div className="flex flex-wrap gap-3">
          {availableColors.map((c) => {
            const isSelected = selectedColors.includes(c.name);

            return (
              <button
                type="button"
                key={c.name}
                onClick={() =>
                  toggle(selectedColors, setSelectedColors, c.name)
                }
                className={`w-9 h-9 rounded-full border transition-all flex items-center justify-center ${
                  isSelected
                    ? "ring-2 ring-offset-2 ring-red-500 scale-110"
                    : "border-neutral-200 hover:scale-105"
                }`}
                style={{ backgroundColor: c.hex }}
                title={c.name}
              >
                {isSelected && (
                  <Check
                    size={12}
                    className={
                      c.name.toLowerCase() === "white"
                        ? "text-black"
                        : "text-white"
                    }
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* SIZE */}
      <div className="mb-8 pb-8 border-b border-neutral-100">
        <p className="text-[10px] font-black uppercase text-neutral-400 tracking-[0.25em] mb-4">
          Size
        </p>

        <div className="grid grid-cols-3 gap-2">
          {availableSizes.map((s) => {
            const isSelected = selectedSizes.includes(s);

            return (
              <button
                type="button"
                key={s}
                onClick={() => toggle(selectedSizes, setSelectedSizes, s)}
                className={`py-2 text-xs font-bold border rounded-xl transition-all hover:scale-105 ${
                  isSelected
                    ? "bg-black text-white border-black"
                    : "bg-white text-neutral-500 border-neutral-200 hover:border-black"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* RATING */}
      <div>
        <p className="text-[10px] font-black uppercase text-neutral-400 tracking-[0.25em] mb-4">
          Min Rating
        </p>

        <div className="space-y-1">
          {[4, 3, 2].map((r) => {
            const isActive = minRating === r;

            return (
              <button
                type="button"
                key={r}
                onClick={() => setMinRating(isActive ? 0 : r)}
                className={`flex items-center w-full p-2.5 text-xs rounded-xl transition-colors ${
                  isActive
                    ? "bg-neutral-100 font-bold text-black"
                    : "text-neutral-500 hover:bg-neutral-50"
                }`}
              >
                <div className="flex text-yellow-400 mr-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={12}
                      fill={i < r ? "currentColor" : "none"}
                    />
                  ))}
                </div>

                <span>{r}+ Stars</span>
              </button>
            );
          })}
        </div>
      </div>

    </aside>
  );
}