import Link from "next/link";
import ProductCard from "./ProductCard";

export interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  category: string;
  images: {
    public_id: string;
    url: string;
  }[];
  stock?: number;
}

interface FeaturedProductsProps {
  products: Product[];
}

export default function FeaturedProducts({ products }: FeaturedProductsProps) {
  return (
    <section className="py-10 sm:py-14">
      <div className="flex items-end justify-between gap-4 mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
          Latest products
        </h2>
        {products.length > 0 && (
          <Link
            href="/products"
            className="shrink-0 py-1 text-rose-600 hover:text-rose-700 font-medium hover:underline underline-offset-4"
          >
            View all
          </Link>
        )}
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white text-center px-6 py-12">
          <p className="font-semibold text-gray-900">
            No products to show right now
          </p>
          <p className="mt-1 text-gray-600">
            Please check back soon, or subscribe below to hear about new styles.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              id={product._id}
              name={product.name}
              price={product.price}
              originalPrice={product.originalPrice}
              image={product.images[0]?.url || ""}
              category={product.category}
              stock={product.stock}
            />
          ))}
        </div>
      )}
    </section>
  );
}
