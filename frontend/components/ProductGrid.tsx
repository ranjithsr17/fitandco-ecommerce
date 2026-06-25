import ProductCard from "./ProductCard";

export type Product = {
  _id: string;
  name: string;
  slug: string;
  price: number;
  category: string;
  categorySlug: string;
  images?: string[];
  variants?: {
    color: string;
    images: string[];
  }[];
  inventory?: { size: string; stock: number }[];
  stock?: number;
  rating: number;
  gender?: "men" | "women" | string;
};

type Props = {
  products?: Product[];
};

export default function ProductGrid({ products }: Props) {
  if (!products || !Array.isArray(products) || products.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5 lg:gap-6">
      {products.map((product) => {
        if (!product || !product._id) return null;

        return <ProductCard key={product._id} product={product} />;
      })}
    </div>
  );
}