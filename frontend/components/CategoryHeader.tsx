"use client";

type Props = {
  gender: string;
  category: string;
  total: number;
};

export default function CategoryHeader({ gender, category, total }: Props) {
  const genderLabel = gender
    ? gender.charAt(0).toUpperCase() + gender.slice(1)
    : "";

  const categoryLabel = category ? category.replace(/-/g, " ") : "";

  return (
    <section className="pb-10">
      <p className="text-xs font-semibold tracking-[0.25em] uppercase text-neutral-600 mb-5">
        Home
        <span className="mx-2 text-neutral-400">/</span>
        {genderLabel}
        <span className="mx-2 text-neutral-400">/</span>
        <span className="text-black">{categoryLabel}</span>
      </p>

      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-[-0.04em] uppercase leading-none text-black">
            {categoryLabel}
          </h1>

          <p className="mt-4 text-neutral-700 text-lg">
            Discover premium essentials crafted for everyday wear.
          </p>
        </div>

        <div className="md:text-right">
          <div className="text-3xl font-black text-black">{total}</div>

          <div className="text-xs uppercase tracking-[0.25em] text-neutral-500">
            Products
          </div>
        </div>
      </div>
    </section>
  );
}
