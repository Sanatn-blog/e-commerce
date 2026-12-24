"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  order: number;
}

interface CategoryGridProps {
  categories: Category[];
}

export default function CategoryGrid({ categories }: CategoryGridProps) {
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

  if (categories.length === 0) {
    return null;
  }

  return (
    <section className="py-10 sm:py-14">
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 mb-6">
        Shop by category
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {categories.map((category) => {
          const hasImage =
            category.image.trim() !== "" && !imageErrors.has(category._id);

          return (
            <Link
              key={category._id}
              href={`/${category.slug}`}
              className={`group relative aspect-4/5 rounded-xl overflow-hidden flex items-end p-4 ${
                hasImage
                  ? "bg-gray-200 text-white"
                  : "bg-rose-100 text-gray-900 hover:bg-rose-200 transition-colors"
              }`}
            >
              {hasImage && (
                <>
                  <Image
                    src={category.image}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                    unoptimized
                    onError={() =>
                      setImageErrors((prev) => new Set(prev).add(category._id))
                    }
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-transparent" />
                </>
              )}
              <h3 className="relative text-lg font-semibold">
                {category.name}
              </h3>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
