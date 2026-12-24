"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, ImageIcon, Star } from "lucide-react";
import { useWishlist } from "@/app/context/WishlistContext";
import { formatCurrency } from "@/lib/currency";

interface ProductCardProps {
  id: string | number;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  rating?: number;
  reviews?: number;
  stock?: number;
}

export default function ProductCard({
  id,
  name,
  price,
  originalPrice,
  image,
  category,
  rating = 0,
  reviews = 0,
  stock,
}: ProductCardProps) {
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const inWishlist = isInWishlist(String(id));
  const isOutOfStock = stock === 0;

  const discount =
    originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  const handleToggleWishlist = () => {
    if (inWishlist) {
      removeFromWishlist(String(id));
    } else {
      addToWishlist({
        _id: String(id),
        name,
        price,
        image,
        category,
      });
    }
  };

  return (
    <div className="group relative h-full bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-shadow overflow-hidden">
      <Link href={`/product/${id}`} className="block h-full">
        <div className="relative aspect-4/5 bg-gray-100 flex items-center justify-center overflow-hidden">
          {image ? (
            <Image
              src={image}
              alt={name}
              fill
              className={`object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none ${
                isOutOfStock ? "opacity-60" : ""
              }`}
              sizes="(max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <ImageIcon
              className="w-12 h-12 text-gray-300"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          )}
          {isOutOfStock ? (
            <span className="absolute top-3 left-3 bg-gray-900 text-white px-2 py-1 rounded-md text-xs font-semibold">
              Out of stock
            </span>
          ) : (
            discount > 0 && (
              <span className="absolute top-3 left-3 bg-rose-600 text-white px-2 py-1 rounded-md text-xs font-semibold">
                {discount}% off
              </span>
            )
          )}
        </div>
        <div className="p-3 sm:p-4">
          <p className="text-xs text-gray-500 capitalize mb-1">{category}</p>
          <h3 className="text-sm sm:text-base font-medium text-gray-900 line-clamp-2">
            {name}
          </h3>
          {reviews > 0 && (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-gray-600">
              <Star
                className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                aria-hidden="true"
              />
              <span className="sr-only">Rated</span>
              {rating} ({reviews})
            </p>
          )}
          <div className="mt-2 flex items-baseline gap-x-2 flex-wrap">
            <span className="text-base sm:text-lg font-bold text-gray-900">
              {formatCurrency(price)}
            </span>
            {discount > 0 && originalPrice && (
              <span className="text-sm text-gray-500 line-through">
                {formatCurrency(originalPrice)}
              </span>
            )}
          </div>
        </div>
      </Link>
      <button
        type="button"
        onClick={handleToggleWishlist}
        aria-pressed={inWishlist}
        aria-label={`${
          inWishlist ? "Remove from" : "Add to"
        } wishlist: ${name}`}
        title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute top-2 right-2 h-10 w-10 flex items-center justify-center rounded-full bg-white/90 hover:bg-white text-rose-600 shadow-sm transition-colors"
      >
        <Heart
          className={`w-5 h-5 ${inWishlist ? "fill-current" : ""}`}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
