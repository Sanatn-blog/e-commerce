"use client";

import Link from "next/link";
import { Heart, Share2 } from "lucide-react";
import ProductCard from "../components/ProductCard";
import { useToast } from "../context/ToastContext";
import { useWishlist } from "../context/WishlistContext";

export default function WishlistPage() {
  const { wishlist, wishlistLoaded } = useWishlist();
  const toast = useToast();

  // The wishlist is saved in this browser only, so a link to this page would
  // show other people their own wishlist. Share links to the products instead.
  const handleShare = async () => {
    const text = [
      "My FashionStore wishlist:",
      ...wishlist.map(
        (item) => `${item.name}: ${window.location.origin}/product/${item._id}`
      ),
    ].join("\n");

    if (navigator.share) {
      try {
        await navigator.share({ title: "My wishlist", text });
        return;
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      toast.success("Wishlist copied. Paste it anywhere to share it.");
    } catch {
      toast.error("We couldn't share your wishlist.");
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl grow px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          Wishlist{" "}
          {wishlist.length > 0 && (
            <span className="ml-1 text-lg font-normal text-gray-500">
              {wishlist.length} {wishlist.length === 1 ? "item" : "items"}
            </span>
          )}
        </h1>
        {wishlist.length > 0 && (
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-900 transition-colors hover:border-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            Share
          </button>
        )}
      </div>

      {!wishlistLoaded ? (
        <p role="status" className="mt-6 text-gray-600">
          Loading your wishlist...
        </p>
      ) : wishlist.length === 0 ? (
        <div className="mt-6 rounded-xl border border-gray-200 bg-white px-6 py-14 text-center">
          <Heart
            className="mx-auto h-10 w-10 text-gray-400"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            Your wishlist is empty
          </h2>
          <p className="mt-1 text-gray-600">
            Tap the heart on any product to save it here.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-rose-600 px-6 font-semibold text-white transition-colors hover:bg-rose-700"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {wishlist.map((item) => (
            <ProductCard
              key={item._id}
              id={item._id}
              name={item.name}
              price={item.price}
              image={item.image}
              category={item.category}
            />
          ))}
        </div>
      )}
    </main>
  );
}
