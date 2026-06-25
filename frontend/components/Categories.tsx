"use client";

import CategoryCard from "./CategoryCard";

type Category = {
  _id: string;
  name: string;
  slug: string;
  image: string;
  gender: "men" | "women";
};

interface CategoriesProps {
  categories?: Category[];
}

export default function Categories({ categories = [] }: CategoriesProps) {
  return (
    <section
      aria-label="Product Categories"
      className="max-w-350 mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16"
    >
      <h2 className="text-center text-[22px] font-semibold tracking-[0.15em] mb-6">
        CATEGORIES
      </h2>

      {!categories.length ? (
        <p className="text-center text-gray-500 text-sm">
          Categories will appear here soon.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {categories.map((category) => (
            <CategoryCard
              key={category._id || category.slug}
              category={category}
            />
          ))}
        </div>
      )}
    </section>
  );
}