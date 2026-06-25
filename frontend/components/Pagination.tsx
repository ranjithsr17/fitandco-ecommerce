"use client";

type Props = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: Props) {
  if (totalPages <= 1) return null;

  const getPages = () => {
    const pages: (number | string)[] = [];

    // Always show first page
    pages.push(1);

    // Left dots
    if (currentPage > 3) {
      pages.push("...");
    }

    // Middle pages
    for (
      let i = Math.max(2, currentPage - 1);
      i <= Math.min(totalPages - 1, currentPage + 1);
      i++
    ) {
      pages.push(i);
    }

    // Right dots
    if (currentPage < totalPages - 2) {
      pages.push("...");
    }

    // Always show last page
    if (totalPages > 1) {
      pages.push(totalPages);
    }

    return pages;
  };

  const pages = getPages();

  return (
    <div className="flex items-center justify-center gap-8 mt-16 pt-10 border-t border-neutral-100">

      {/* PREV */}
      <button
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="text-[10px] font-bold uppercase tracking-[0.25em] text-neutral-400 hover:text-black disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        Prev
      </button>

      {/* PAGE NUMBERS */}
      <div className="flex items-center gap-2">
        {pages.map((page, i) =>
          page === "..." ? (
            <span key={i} className="px-1 text-neutral-300 text-sm">
              ···
            </span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(Number(page))}
              className={`w-9 h-9 flex items-center justify-center rounded-full text-sm font-bold transition-all ${
                currentPage === page
                  ? "bg-black text-white"
                  : "text-neutral-400 hover:text-black hover:bg-neutral-50"
              }`}
            >
              {page}
            </button>
          )
        )}
      </div>

      {/* NEXT */}
      <button
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="text-[10px] font-bold uppercase tracking-[0.25em] text-neutral-400 hover:text-black disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        Next
      </button>
    </div>
  );
}