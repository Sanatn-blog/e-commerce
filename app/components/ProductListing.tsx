"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import SortSelect from "./SortSelect";
import {
  mainCategory,
  sortProducts,
  type Sort,
  type StoreProduct,
} from "@/lib/storeProducts";

interface ProductListingProps {
  header: ReactNode;
  products: StoreProduct[];
  // What the filter buttons choose between
  filterBy: "category" | "subcategory";
  defaultSort?: Sort;
  emptyTitle: string;
}

export function ListingHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
        {title}
      </h1>
      <p className="mt-2 max-w-2xl text-gray-600 sm:text-lg">{description}</p>
    </>
  );
}

export default function ProductListing({
  header,
  products,
  filterBy,
  defaultSort = "newest",
  emptyTitle,
}: ProductListingProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<Sort>(defaultSort);

  const groupOf = (product: StoreProduct) =>
    filterBy === "category" ? mainCategory(product) : product.subcategory;

  const groups = [
    ...new Set(products.map(groupOf).filter((group) => group !== undefined)),
  ];
  const sorted = useMemo(
    () => sortProducts(products, sortBy),
    [products, sortBy]
  );
  const visible = sorted.filter(
    (product) => selected === null || groupOf(product) === selected
  );

  return (
    <main className="mx-auto w-full max-w-7xl grow px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {header}

      {products.length === 0 ? (
        <div className="mt-8 rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
          <h2 className="text-lg font-semibold text-gray-900">{emptyTitle}</h2>
          <p className="mt-1 text-gray-600">
            Have a look at our full collection instead.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-rose-600 px-6 font-semibold text-white transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
          >
            View all products
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {groups.length > 1 && (
              <div
                role="group"
                aria-label="Filter by type"
                className="flex flex-wrap gap-2"
              >
                {[null, ...groups].map((group) => (
                  <button
                    key={group ?? "all"}
                    type="button"
                    aria-pressed={selected === group}
                    onClick={() => setSelected(group)}
                    className={`min-h-10 rounded-full border px-4 text-sm font-medium capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 ${
                      selected === group
                        ? "border-gray-900 bg-gray-900 text-white"
                        : "border-gray-300 bg-white text-gray-700 hover:border-gray-900 hover:text-gray-900"
                    }`}
                  >
                    {group === null ? "All" : group.replace(/-/g, " ")}
                  </button>
                ))}
              </div>
            )}
            <div className="flex grow items-center justify-between gap-4 lg:justify-end">
              <p
                role="status"
                className="text-sm whitespace-nowrap text-gray-600"
              >
                {visible.length} {visible.length === 1 ? "product" : "products"}
              </p>
              <SortSelect value={sortBy} onChange={setSortBy} />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {visible.map((product) => (
              <ProductCard key={product.id} {...product} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
