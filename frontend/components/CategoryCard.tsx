"use client";

import { useRouter } from "next/navigation";
import MyImage from "@/components/MyImage";

type Category = {
  _id: string;
  name: string;
  slug: string;
  image: string;
  gender: "men" | "women";
};

interface CategoryCardProps {
  category: Category;
}

export default function CategoryCard({ category }: CategoryCardProps) {
  const router = useRouter();

  const handleClick = () => {
    router.push(`/${category.gender}/${category.slug}`);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter") handleClick();
      }}
      className="group cursor-pointer"
    >
      <div className="relative overflow-hidden rounded-lg">
        <MyImage
          src={category.image || "/placeholder.png"}
          alt={category.name}
          className="w-full h-[260px] sm:h-[280px] md:h-[320px] object-cover transition-transform duration-500 ease-out group-hover:scale-110"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/0 to-black/0 group-hover:from-black/60 transition duration-300" />

        <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm font-semibold tracking-widest drop-shadow-md">
          {category.name.toUpperCase()}
        </p>
      </div>
    </div>
  );
}