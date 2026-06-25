"use client";

import { useState, useRef, useEffect } from "react";
import {
  ChevronDown,
  X,
  Check,
  Star,
  Tag,
  Palette,
  IndianRupee,
  SlidersHorizontal,
} from "lucide-react";

type ColorOption = { name: string; hex: string };

type Props = {
  selectedSizes: string[];
  setSelectedSizes: (value: string[]) => void;
  availableSizes?: string[];

  price: number;
  setPrice: (value: number) => void;
  maxPrice?: number;

  selectedColors: string[];
  setSelectedColors: (value: string[]) => void;
  availableColors?: ColorOption[];

  minRating: number;
  setMinRating: (value: number) => void;

  sortBy: string;
  setSortBy: (value: string) => void;

  clearFilters: () => void;
};

const SORT_OPTIONS = [
  { value: "recommended", label: "Recommended" },
  { value: "newest", label: "Newest Arrivals" },
  { value: "low-high", label: "Price: Low to High" },
  { value: "high-low", label: "Price: High to Low" },
];
export default function FilterBar({
  selectedSizes,
  setSelectedSizes,
  availableSizes = ["S", "M", "L", "XL", "XXL"],

  price,
  setPrice,
  maxPrice = 5000,

  selectedColors,
  setSelectedColors,
  availableColors = [
    { name: "Black", hex: "#000000" },
    { name: "White", hex: "#ffffff" },
    { name: "Blue", hex: "#1e40af" },
    { name: "Beige", hex: "#d6d3d1" },
  ],

  minRating,
  setMinRating,

  sortBy,
  setSortBy,

  clearFilters,
}: Props) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  /* CLOSE DROPDOWN ON OUTSIDE CLICK */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const toggleItem = (
    list: string[],
    setList: (value: string[]) => void,
    item: string,
  ) => {
    setList(
      list.includes(item) ? list.filter((i) => i !== item) : [...list, item],
    );
  };

  const safeMaxPrice = Math.max(maxPrice ?? 5000, 500);
  const safePrice = Math.min(price ?? 5000, safeMaxPrice);

  const activeFilterCount =
    selectedSizes.length +
    selectedColors.length +
    (minRating > 0 ? 1 : 0) +
    (safePrice < safeMaxPrice ? 1 : 0);

  const sortLabel =
    SORT_OPTIONS.find((o) => o.value === sortBy)?.label || "Sort";

  const chipClass = (active: boolean) =>
    `flex items-center gap-1.5 px-4 py-2.5 text-[11px] font-bold uppercase tracking-widest border rounded-full transition-colors whitespace-nowrap ${
      active
        ? "border-black bg-black text-white shadow-md"
        : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 hover:shadow-sm"
    }`;

  return (
    <div
      ref={wrapRef}
      className="sticky top-18 z-40 overflow-visible -mx-4 md:-mx-6 px-4 md:px-6 bg-white/90 backdrop-blur-xl border-b border-neutral-100 shadow-[0_2px_20px_rgba(0,0,0,0.04)]"
    >
      <div className="flex flex-wrap items-center gap-3 py-4 overflow-visible min-h-18">
        {/* FILTERS LABEL */}
        <div className="hidden md:flex items-center gap-2 pr-2 text-[11px] font-black uppercase tracking-widest text-neutral-400 shrink-0">
          <SlidersHorizontal size={14} />
          Filters
        </div>

        {/* SIZE */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === "size" ? null : "size")}
            className={chipClass(
              selectedSizes.length > 0 || openMenu === "size",
            )}
          >
            <Tag size={14} />
            Size {selectedSizes.length > 0 && `(${selectedSizes.length})`}
            <ChevronDown
              size={14}
              className={`transition-transform ${openMenu === "size" ? "rotate-180" : ""}`}
            />
          </button>

          {openMenu === "size" && (
            <div className="absolute left-0 top-full mt-2 w-56 bg-white border border-neutral-200 rounded-2xl shadow-xl p-4 z-40 animate-slide-up">
              <div className="grid grid-cols-3 gap-2">
                {availableSizes.map((s) => {
                  const isSelected = selectedSizes.includes(s);
                  return (
                    <button
                      type="button"
                      key={s}
                      onClick={() =>
                        toggleItem(selectedSizes, setSelectedSizes, s)
                      }
                      className={`py-2 text-xs font-bold border rounded-lg transition-all ${
                        isSelected
                          ? "bg-black text-white border-black"
                          : "bg-white text-neutral-600 border-neutral-200 hover:border-black"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* COLOR */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === "color" ? null : "color")}
            className={chipClass(
              selectedColors.length > 0 || openMenu === "color",
            )}
          >
            <Palette size={14} />
            Color {selectedColors.length > 0 && `(${selectedColors.length})`}
            <ChevronDown
              size={14}
              className={`transition-transform ${openMenu === "color" ? "rotate-180" : ""}`}
            />
          </button>

          {openMenu === "color" && (
            <div className="absolute left-0 top-full mt-2 w-56 bg-white border border-neutral-200 rounded-2xl shadow-xl p-4 z-40 animate-slide-up">
              <div className="flex flex-wrap gap-3">
                {availableColors.map((c) => {
                  const isSelected = selectedColors.includes(c.name);
                  return (
                    <button
                      type="button"
                      key={c.name}
                      onClick={() =>
                        toggleItem(selectedColors, setSelectedColors, c.name)
                      }
                      title={c.name}
                      className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all ${
                        isSelected
                          ? "ring-2 ring-offset-2 ring-red-500 scale-110"
                          : "border-neutral-200 hover:scale-105"
                      }`}
                      style={{ backgroundColor: c.hex }}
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
          )}
        </div>

        {/* PRICE */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === "price" ? null : "price")}
            className={chipClass(
              safePrice < safeMaxPrice || openMenu === "price",
            )}
          >
            <IndianRupee size={14} />
            Price
            <ChevronDown
              size={14}
              className={`transition-transform ${openMenu === "price" ? "rotate-180" : ""}`}
            />
          </button>

          {openMenu === "price" && (
            <div className="absolute left-0 top-full mt-2 w-64 bg-white border border-neutral-200 rounded-2xl shadow-xl p-5 z-40 animate-slide-up">
              <div className="flex justify-between items-end mb-3">
                <span className="text-[10px] font-black uppercase text-neutral-400 tracking-[0.2em]">
                  Max Price
                </span>
                <span className="text-base font-black text-red-500">
                  ₹{safePrice}
                </span>
              </div>

              <input
                type="range"
                min={500}
                max={safeMaxPrice}
                step={100}
                value={safePrice}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full accent-red-500 cursor-pointer"
                aria-label="Maximum price filter"
              />
            </div>
          )}
        </div>

        {/* RATING */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === "rating" ? null : "rating")}
            className={chipClass(minRating > 0 || openMenu === "rating")}
          >
            <Star size={14} />
            Rating {minRating > 0 && `${minRating}+`}
            <ChevronDown
              size={14}
              className={`transition-transform ${openMenu === "rating" ? "rotate-180" : ""}`}
            />
          </button>

          {openMenu === "rating" && (
            <div className="absolute left-0 top-full mt-2 w-48 bg-white border border-neutral-200 rounded-2xl shadow-xl p-2 z-40 animate-slide-up">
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
          )}
        </div>

        {/* CLEAR ALL */}
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="flex items-center gap-1 px-3 py-2.5 text-[11px] font-bold uppercase tracking-widest text-neutral-400 hover:text-red-500 transition-colors shrink-0"
          >
            <X size={14} /> Clear ({activeFilterCount})
          </button>
        )}

        {/* DIVIDER */}
        <div className="hidden sm:block w-px h-6 bg-neutral-200 shrink-0" />

        {/* SORT — PUSHED RIGHT */}
        <div className="relative ml-auto shrink-0 pl-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === "sort" ? null : "sort")}
            className="flex items-center justify-between w-full sm:w-auto gap-1.5 px-5 py-2.5 text-[11px] font-bold uppercase tracking-widest border border-neutral-200 rounded-full bg-white hover:border-neutral-400 hover:shadow-sm transition-all"
          >
            {sortLabel}
            <ChevronDown
              size={14}
              className={`transition-transform ${openMenu === "sort" ? "rotate-180" : ""}`}
            />
          </button>

          {openMenu === "sort" && (
            <div className="absolute right-0 top-full mt-2 w-52 bg-white border border-neutral-200 rounded-2xl shadow-xl p-2 z-40 animate-slide-up">
              {SORT_OPTIONS.map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => {
                    setSortBy(opt.value);
                    setOpenMenu(null);
                  }}
                  className={`flex items-center justify-between w-full p-2.5 text-xs font-bold rounded-xl transition-colors ${
                    sortBy === opt.value
                      ? "bg-black text-white"
                      : "text-neutral-500 hover:bg-neutral-50"
                  }`}
                >
                  {opt.label}
                  {sortBy === opt.value && <Check size={14} />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2 pb-4">
          {selectedSizes.map((size) => (
            <button
              key={size}
              onClick={() =>
                setSelectedSizes(selectedSizes.filter((s) => s !== size))
              }
              className="px-3 py-1 rounded-full bg-black text-white text-[10px] font-bold uppercase tracking-wider"
            >
              {size} ×
            </button>
          ))}

          {selectedColors.map((color) => (
            <button
              key={color}
              onClick={() =>
                setSelectedColors(selectedColors.filter((c) => c !== color))
              }
              className="px-3 py-1 rounded-full bg-black text-white text-[10px] font-bold uppercase tracking-wider"
            >
              {color} ×
            </button>
          ))}

          {minRating > 0 && (
            <button
              onClick={() => setMinRating(0)}
              className="px-3 py-1 rounded-full bg-black text-white text-[10px] font-bold uppercase tracking-wider"
            >
              {minRating}+ Stars ×
            </button>
          )}
        </div>
      )}
    </div>
  );
}