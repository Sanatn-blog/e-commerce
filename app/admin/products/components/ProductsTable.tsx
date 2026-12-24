"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ExternalLink, Loader2, Pencil, RefreshCw, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { formatCurrency } from "@/lib/currency";
import { LOW_STOCK } from "@/lib/lowStock";
import { categorySlugs } from "@/lib/productCategories";
import { refreshAdminCounts } from "../../components/AdminSidebar";
import CustomAlert from "../../components/CustomAlert";
import { ProductsSkeleton } from "../../components/skeletons";
import {
  DELETE_ICON_BUTTON,
  EmptyState,
  FILTER_SELECT,
  FilterTabs,
  ICON_BUTTON,
  LoadError,
  PANEL,
  PRIMARY_BUTTON,
  ROW,
  SECONDARY_BUTTON,
  SearchInput,
  TABLE_HEAD,
  TD,
  TH,
  TOOLBAR,
  plural,
} from "../../components/ui";
import { useCustomAlert } from "../../hooks/useCustomAlert";
import StockCell from "./StockCell";

interface Product {
  _id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  stock: number;
  images: { public_id: string; url: string }[];
}

const STOCK_TABS: {
  value: string;
  label: string;
  includes: (product: Product) => boolean;
}[] = [
  { value: "all", label: "All", includes: () => true },
  {
    value: "low",
    label: "Low or out of stock",
    includes: (p) => p.stock <= LOW_STOCK,
  },
  { value: "out", label: "Out of stock", includes: (p) => p.stock <= 0 },
];

// The API sends the newest first
const SORTS: Record<string, (a: Product, b: Product) => number> = {
  newest: () => 0,
  name: (a, b) => a.name.localeCompare(b.name),
  stock: (a, b) => a.stock - b.stock,
  "price-low": (a, b) => a.price - b.price,
  "price-high": (a, b) => b.price - a.price,
};

/** One slug for a category that products are filed under with two */
const mainSlug = (slug: string) => categorySlugs(slug)[0];

export default function ProductsTable() {
  const searchParams = useSearchParams();
  // The dashboard links here with a stock level, the categories with a category
  const linkedStock = searchParams.get("stock") ?? "all";
  const linkedCategory = searchParams.get("category") ?? "all";
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(linkedCategory);
  const [stock, setStock] = useState(linkedStock);
  const [sort, setSort] = useState("newest");
  const [categoryNames, setCategoryNames] = useState<Map<string, string>>(
    new Map()
  );

  // Follow a new link while this page is already open
  const [appliedParams, setAppliedParams] = useState(searchParams);
  if (appliedParams !== searchParams) {
    setAppliedParams(searchParams);
    setStock(linkedStock);
    setCategory(linkedCategory);
  }

  const { isOpen, config, showConfirm, closeAlert, handleConfirm } =
    useCustomAlert();

  const fetchProducts = async () => {
    try {
      const response = await fetch("/api/products");
      const data = await response.json();
      if (!data.success) throw new Error(data.error);
      setProducts(data.products);
      setFailed(false);
    } catch (error) {
      console.error("Error fetching products:", error);
      setFailed(true);
      toast.error("Could not load products");
    } finally {
      setLoading(false);
    }
  };

  // Without the names the list still works, with the slugs
  const fetchCategoryNames = async () => {
    try {
      const response = await fetch("/api/admin/categories");
      const data = await response.json();
      if (!data.success) throw new Error(data.error);
      setCategoryNames(
        new Map(
          data.categories.map((c: { slug: string; name: string }) => [
            mainSlug(c.slug),
            c.name,
          ])
        )
      );
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategoryNames();
  }, []);

  const refresh = () => {
    setLoading(true);
    fetchProducts();
  };

  const saveStock = async ({ _id, name }: Product, newStock: number) => {
    try {
      const response = await fetch(`/api/products/${_id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: newStock }),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error);
      setProducts((prev) =>
        prev.map((p) => (p._id === _id ? { ...p, stock: newStock } : p))
      );
      toast.success(`${name} now has ${newStock} in stock`);
      refreshAdminCounts();
      return true;
    } catch (error) {
      console.error("Error updating stock:", error);
      toast.error("Could not update the stock. Please try again.");
      return false;
    }
  };

  const deleteProduct = async ({ _id, name }: Product) => {
    setDeleting(_id);
    try {
      const response = await fetch(`/api/products/${_id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error);
      setProducts((prev) => prev.filter((p) => p._id !== _id));
      toast.success(`${name} deleted`);
      refreshAdminCounts();
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error("Could not delete the product. Please try again.");
    } finally {
      setDeleting(null);
    }
  };

  const confirmDelete = (product: Product) =>
    showConfirm(
      {
        title: "Delete this product?",
        message: `${product.name} and its images will be removed. This can't be undone.`,
        confirmText: "Delete",
      },
      () => deleteProduct(product)
    );

  const categoryName = (slug: string) =>
    categoryNames.get(mainSlug(slug)) ?? slug.replaceAll("-", " ");
  const categories = [
    ...new Set(products.map((p) => mainSlug(p.category))),
  ].sort((a, b) => categoryName(a).localeCompare(categoryName(b)));

  // The stock tabs count what the other filters leave
  const query = search.trim().toLowerCase();
  const matching = products.filter(
    (product) =>
      product.name.toLowerCase().includes(query) &&
      (category === "all" || mainSlug(product.category) === mainSlug(category))
  );
  const stockTab =
    STOCK_TABS.find(({ value }) => value === stock) ?? STOCK_TABS[0];
  const visible = matching.filter(stockTab.includes).sort(SORTS[sort]);

  if (products.length === 0) {
    return (
      <div className={PANEL}>
        {loading ? (
          <ProductsSkeleton />
        ) : failed ? (
          <LoadError
            message="Could not load products."
            onRetry={refresh}
          />
        ) : (
          <EmptyState
            title="No products yet"
            hint="Add your first product to start selling."
          >
            <Link href="/admin/products/add" className={PRIMARY_BUTTON}>
              Add product
            </Link>
          </EmptyState>
        )}
      </div>
    );
  }

  return (
    <>
      <CustomAlert
        {...config}
        isOpen={isOpen}
        onClose={closeAlert}
        onConfirm={handleConfirm}
      />
      <div className={PANEL}>
        <FilterTabs
          label="Filter by stock"
          value={stockTab.value}
          onChange={setStock}
          tabs={STOCK_TABS.map(({ value, label, includes }) => ({
            value,
            label,
            count: matching.filter(includes).length,
          }))}
        />
        <div className={TOOLBAR}>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search products"
          />
          <select
            aria-label="Category"
            value={category === "all" ? category : mainSlug(category)}
            onChange={(e) => setCategory(e.target.value)}
            className={FILTER_SELECT}
          >
            <option value="all">All categories</option>
            {categories.map((slug) => (
              <option key={slug} value={slug} className="capitalize">
                {categoryName(slug)}
              </option>
            ))}
          </select>
          <select
            aria-label="Sort by"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className={FILTER_SELECT}
          >
            <option value="newest">Newest first</option>
            <option value="name">Name</option>
            <option value="stock">Lowest stock</option>
            <option value="price-low">Lowest price</option>
            <option value="price-high">Highest price</option>
          </select>
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            aria-label="Refresh products"
            title="Refresh"
            className={ICON_BUTTON}
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        {visible.length === 0 ? (
          <EmptyState title="No products match your filters">
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("all");
                setStock("all");
              }}
              className={SECONDARY_BUTTON}
            >
              Clear filters
            </button>
          </EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className={TABLE_HEAD}>
                <tr>
                  <th className={TH}>Product</th>
                  <th className={`${TH} hidden md:table-cell`}>Category</th>
                  <th className={`${TH} hidden text-right sm:table-cell`}>
                    Price
                  </th>
                  <th className={TH}>Stock</th>
                  <th className={TH}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {visible.map((product) => (
                  <tr key={product._id} className={ROW}>
                    <td className={TD}>
                      <div className="flex items-center gap-3">
                        {product.images[0]?.url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.images[0].url}
                            alt=""
                            loading="lazy"
                            className="size-12 shrink-0 rounded-lg bg-gray-100 object-cover"
                          />
                        ) : (
                          <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-center text-[10px] leading-tight text-gray-500">
                            No image
                          </div>
                        )}
                        <div className="min-w-0">
                          <Link
                            href={`/admin/products/edit/${product._id}`}
                            className="rounded font-medium text-gray-900 hover:text-rose-700 hover:underline focus-visible:outline-2 focus-visible:outline-rose-600"
                          >
                            {product.name}
                          </Link>
                          <p className="text-xs text-gray-600 sm:hidden">
                            {formatCurrency(product.price)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className={`${TD} hidden capitalize md:table-cell`}>
                      {categoryName(product.category)}
                    </td>
                    <td
                      className={`${TD} hidden text-right font-medium text-gray-900 tabular-nums sm:table-cell`}
                    >
                      {formatCurrency(product.price)}
                      {!!product.originalPrice && !!product.discount && (
                        <p className="text-xs font-normal whitespace-nowrap text-gray-500">
                          <s>{formatCurrency(product.originalPrice)}</s>{" "}
                          {product.discount}% off
                        </p>
                      )}
                    </td>
                    <td className={TD}>
                      <StockCell
                        name={product.name}
                        stock={product.stock}
                        onSave={(newStock) => saveStock(product, newStock)}
                      />
                    </td>
                    <td className={`${TD} text-right whitespace-nowrap`}>
                      <a
                        href={`/product/${product._id}`}
                        target="_blank"
                        aria-label={`View ${product.name} in store`}
                        title="View in store"
                        className={`${ICON_BUTTON} max-lg:hidden`}
                      >
                        <ExternalLink size={18} />
                      </a>
                      <Link
                        href={`/admin/products/edit/${product._id}`}
                        aria-label={`Edit ${product.name}`}
                        title="Edit"
                        className={`${ICON_BUTTON} max-sm:hidden`}
                      >
                        <Pencil size={18} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => confirmDelete(product)}
                        disabled={deleting === product._id}
                        aria-label={`Delete ${product.name}`}
                        title="Delete"
                        className={DELETE_ICON_BUTTON}
                      >
                        {deleting === product._id ? (
                          <Loader2 size={18} className="animate-spin" />
                        ) : (
                          <Trash2 size={18} />
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="border-t border-gray-200 px-5 py-3 text-xs text-gray-600">
          {visible.length === products.length
            ? plural(products.length, "product")
            : `Showing ${visible.length} of ${plural(products.length, "product")}`}
        </p>
      </div>
    </>
  );
}
