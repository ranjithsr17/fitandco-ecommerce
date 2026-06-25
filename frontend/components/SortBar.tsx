'use client';

type Props = {
  gender: string;
  category: string;
  total: number;
  sortBy: string;
  setSortBy: (value: string) => void;
};

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "low-high", label: "Price ↑" },
  { value: "high-low", label: "Price ↓" },
];

export default function SortBar({
  gender,
  category,
  total,
  sortBy,
  setSortBy,
}: Props) {
  const genderLabel = gender ? gender.charAt(0).toUpperCase() + gender.slice(1) : "";
  const categoryLabel = category ? category.charAt(0).toUpperCase() + category.slice(1) : "";

  return (
    <div className="border-b border-neutral-200 pb-6">

      {/* BREADCRUMB */}
      <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-[0.25em] mb-4">
        Home
        <span className="mx-2 text-neutral-300">/</span>
        {genderLabel}
        <span className="mx-2 text-neutral-300">/</span>
        <span className="text-neutral-600">{categoryLabel}</span>
      </p>

      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">

        {/* TITLE + COUNT STAMP */}
        <div className="flex items-end gap-5">
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-[0.95]">
            {categoryLabel || "All"}
          </h1>

          <div className="flex flex-col items-start border-l border-neutral-200 pl-5 pb-1">
            <span className="text-2xl md:text-3xl font-black leading-none text-red-500">
              {String(total ?? 0).padStart(2, "0")}
            </span>
            <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-[0.2em] mt-1">
              {total === 1 ? "Item" : "Items"}
            </span>
          </div>
        </div>

        {/* SORT — SEGMENTED CONTROL */}
        <div className="inline-flex items-center gap-1 bg-neutral-100 rounded-full p-1 self-start">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setSortBy(opt.value)}
              className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-full transition-all duration-200 ${
                sortBy === opt.value
                  ? "bg-black text-white shadow-sm"
                  : "text-neutral-500 hover:text-black"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}