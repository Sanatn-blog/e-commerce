"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "./ProductCard";
import { ListingHeader } from "./ProductListing";
import SortSelect from "./SortSelect";
import { formatCurrency } from "@/lib/currency";
import {
  discountOf,
  mainCategory,
  sortProducts,
  type Sort,
  type StoreProduct,
} from "@/lib/storeProducts";

type ListFilter = "categories" | "types" | "sizes" | "colors";

interface Filters extends Record<ListFilter, string[]> {
  // Kept as typed, so an empty box means no limit
  minPrice: string;
  maxPrice: string;
  inStock: boolean;
  onSale: boolean;
}

const NO_FILTERS: Filters = {
  categories: [],
  types: [],
  sizes: [],
  colors: [],
  minPrice: "",
  maxPrice: "",
  inStock: false,
  onSale: false,
};

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600";

const LETTER_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

// Letter sizes first, then number sizes, then the rest, such as kids' ages
function compareSizes(a: string, b: string) {
  const rank = (size: string) =>
    LETTER_SIZES.includes(size) ? 0 : /^\d+$/.test(size) ? 1 : 2;
  if (rank(a) !== rank(b)) return rank(a) - rank(b);
  if (rank(a) === 0) return LETTER_SIZES.indexOf(a) - LETTER_SIZES.indexOf(b);
  return a.localeCompare(b, undefined, { numeric: true });
}

const unique = (values: (string | undefined)[]) => [
  ...new Set(values.filter((value) => value !== undefined)),
];

const matches = (chosen: string[], values: (string | undefined)[]) =>
  chosen.length === 0 ||
  values.some((value) => value !== undefined && chosen.includes(value));

function Section({
  title,
  open = true,
  children,
}: {
  title: string;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details open={open} className="group border-b border-gray-200 py-2">
      <summary
        className={`flex min-h-11 cursor-pointer list-none items-center justify-between rounded font-semibold text-gray-900 [&::-webkit-details-marker]:hidden ${FOCUS}`}
      >
        {title}
        <ChevronDown
          className="h-5 w-5 text-gray-500 transition-transform group-open:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </summary>
      <div className="pt-1 pb-3">{children}</div>
    </details>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: ReactNode;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-3 text-sm text-gray-700 hover:text-gray-900">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className={`h-4 w-4 accent-rose-600 ${FOCUS}`}
      />
      {label}
    </label>
  );
}

export default function ProductsPageClient({
  products,
}: {
  products: StoreProduct[];
}) {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [sortBy, setSortBy] = useState<Sort>("newest");
  const drawerRef = useRef<HTMLDialogElement>(null);

  const options = useMemo(() => {
    const prices = products.map((product) => product.price);
    return {
      categories: unique(products.map(mainCategory)),
      types: unique(products.map((product) => product.subcategory)).sort(),
      sizes: unique(products.flatMap((product) => product.sizes)).sort(
        compareSizes
      ),
      colors: unique(products.flatMap((product) => product.colors)).sort(),
      minPrice: prices.length > 0 ? Math.min(...prices) : 0,
      maxPrice: prices.length > 0 ? Math.max(...prices) : 0,
    };
  }, [products]);

  const visible = useMemo(() => {
    const min = filters.minPrice === "" ? 0 : Number(filters.minPrice);
    const max = filters.maxPrice === "" ? Infinity : Number(filters.maxPrice);

    return sortProducts(products, sortBy).filter(
      (product) =>
        matches(filters.categories, [mainCategory(product)]) &&
        matches(filters.types, [product.subcategory]) &&
        matches(filters.sizes, product.sizes) &&
        matches(filters.colors, product.colors) &&
        product.price >= min &&
        product.price <= max &&
        (!filters.inStock || product.stock > 0) &&
        (!filters.onSale || discountOf(product) > 0)
    );
  }, [products, filters, sortBy]);

  const activeCount =
    filters.categories.length +
    filters.types.length +
    filters.sizes.length +
    filters.colors.length +
    (filters.minPrice !== "" || filters.maxPrice !== "" ? 1 : 0) +
    (filters.inStock ? 1 : 0) +
    (filters.onSale ? 1 : 0);

  const update = (changes: Partial<Filters>) =>
    setFilters((prev) => ({ ...prev, ...changes }));

  const toggle = (key: ListFilter, value: string) =>
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter((item) => item !== value)
        : [...prev[key], value],
    }));

  const closeDrawer = () => drawerRef.current?.close();

  // The drawer only exists below the lg breakpoint, where the sidebar is hidden
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const handleChange = () => {
      if (desktop.matches) drawerRef.current?.close();
    };
    desktop.addEventListener("change", handleChange);
    return () => desktop.removeEventListener("change", handleChange);
  }, []);

  const checkboxes = (key: ListFilter) =>
    options[key].map((value) => (
      <Checkbox
        key={value}
        label={<span className="capitalize">{value.replace(/-/g, " ")}</span>}
        checked={filters[key].includes(value)}
        onChange={() => toggle(key, value)}
      />
    ));

  const clearButton = (
    <button
      type="button"
      onClick={() => setFilters(NO_FILTERS)}
      className={`min-h-10 rounded text-sm font-medium text-rose-600 hover:text-rose-700 hover:underline ${FOCUS}`}
    >
      Clear all
    </button>
  );

  const filterSections = (
    <>
      <div className="border-b border-gray-200 pb-3">
        <Checkbox
          label="In stock only"
          checked={filters.inStock}
          onChange={() => update({ inStock: !filters.inStock })}
        />
        <Checkbox
          label="On sale"
          checked={filters.onSale}
          onChange={() => update({ onSale: !filters.onSale })}
        />
      </div>
      {options.categories.length > 1 && (
        <Section title="Category">{checkboxes("categories")}</Section>
      )}
      <Section title="Price">
        <div className="flex gap-3">
          {(
            [
              ["minPrice", "From", options.minPrice],
              ["maxPrice", "To", options.maxPrice],
            ] as const
          ).map(([key, label, limit]) => (
            <label key={key} className="flex-1 text-sm text-gray-700">
              {label}
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={filters[key]}
                onChange={(e) => update({ [key]: e.target.value })}
                placeholder={formatCurrency(limit)}
                className="mt-1 min-h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-gray-900 placeholder:text-gray-500 focus:border-transparent focus:ring-2 focus:ring-rose-600 focus:outline-none"
              />
            </label>
          ))}
        </div>
      </Section>
      {options.sizes.length > 0 && (
        <Section title="Size">
          <div className="flex flex-wrap gap-2">
            {options.sizes.map((size) => {
              const chosen = filters.sizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={chosen}
                  onClick={() => toggle("sizes", size)}
                  className={`min-h-10 min-w-10 rounded-lg border px-3 text-sm font-medium transition-colors ${FOCUS} ${
                    chosen
                      ? "border-gray-900 bg-gray-900 text-white"
                      : "border-gray-300 bg-white text-gray-700 hover:border-gray-900"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </Section>
      )}
      {options.types.length > 0 && (
        <Section title="Type" open={false}>
          {checkboxes("types")}
        </Section>
      )}
      {options.colors.length > 0 && (
        <Section title="Color" open={false}>
          {checkboxes("colors")}
        </Section>
      )}
    </>
  );

  const count = `${visible.length} ${
    visible.length === 1 ? "product" : "products"
  }`;

  return (
    <main className="mx-auto w-full max-w-7xl grow px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <ListingHeader
        title="All products"
        description="Browse everything in the store, or narrow it down with the filters."
      />

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside aria-label="Filters" className="hidden lg:block">
          <div className="flex min-h-11 items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
            {activeCount > 0 && clearButton}
          </div>
          <div className="mt-2">{filterSections}</div>
        </aside>

        <div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => drawerRef.current?.showModal()}
              className={`inline-flex min-h-11 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-900 hover:border-gray-900 lg:hidden ${FOCUS}`}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filters{activeCount > 0 && ` (${activeCount})`}
            </button>
            <p
              role="status"
              className="hidden text-sm text-gray-600 sm:block"
            >
              {count}
            </p>
            <div className="ml-auto min-w-0">
              <SortSelect value={sortBy} onChange={setSortBy} />
            </div>
          </div>

          {visible.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3">
              {visible.map((product) => (
                <ProductCard key={product.id} {...product} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
              <h2 className="text-lg font-semibold text-gray-900">
                {activeCount > 0
                  ? "No products match these filters"
                  : "No products here yet"}
              </h2>
              {activeCount > 0 && (
                <>
                  <p className="mt-1 text-gray-600">
                    Remove a filter to see more.
                  </p>
                  <div className="mt-3">{clearButton}</div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <dialog
        ref={drawerRef}
        aria-label="Filters"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeDrawer();
        }}
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(22rem,90vw)] max-w-none translate-x-full bg-white text-gray-900 shadow-xl transition-[translate,display,overlay] duration-250 ease-out transition-discrete backdrop:bg-gray-900/50 open:translate-x-0 motion-reduce:transition-none starting:open:translate-x-full"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 shrink-0 items-center gap-4 border-b border-gray-200 pr-2 pl-5">
            <h2 className="text-lg font-semibold">Filters</h2>
            {activeCount > 0 && clearButton}
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close filters"
              className={`ml-auto flex h-11 w-11 items-center justify-center rounded-full text-gray-700 hover:bg-gray-100 ${FOCUS}`}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-3">
            {filterSections}
          </div>
          <div className="shrink-0 border-t border-gray-200 p-4">
            <button
              type="button"
              onClick={closeDrawer}
              className={`min-h-12 w-full rounded-lg bg-rose-600 px-6 font-semibold text-white transition-colors hover:bg-rose-700 ${FOCUS}`}
            >
              Show {count}
            </button>
          </div>
        </div>
      </dialog>
    </main>
  );
}
