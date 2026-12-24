"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { formatCurrency } from "@/lib/currency";
import { LOW_STOCK } from "@/lib/lowStock";
import { refreshAdminCounts } from "../../components/AdminSidebar";
import CustomAlert from "../../components/CustomAlert";
import { ProductsSkeleton } from "../../components/skeletons";
import {
  Badge,
  DELETE_ICON_BUTTON,
  EmptyState,
  FILTER_SELECT,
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

interface Product {
  _id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  images: { public_id: string; url: string }[];
}

function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) return <Badge tone="red">Out of stock</Badge>;
  if (stock <= LOW_STOCK) return <Badge tone="yellow">{stock} left</Badge>;
  return <Badge tone="green">{stock} in stock</Badge>;
}

export default function ProductsTable() {
  const linkedStock = useSearchParams().get("stock") ?? "all";
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [stock, setStock] = useState(linkedStock);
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
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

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

  const categories = [...new Set(products.map((p) => p.category))].sort();
  const visible = products.filter(
    (product) =>
      product.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      (category === "all" || product.category === category) &&
      (stock === "all" ||
        (stock === "low" && product.stock <= LOW_STOCK) ||
        (stock === "out" && product.stock <= 0))
  );

  if (loading || failed || products.length === 0) {
    return (
      <div className={PANEL}>
        {loading ? (
          <ProductsSkeleton />
        ) : failed ? (
          <LoadError
            message="Could not load products."
            onRetry={() => {
              setLoading(true);
              fetchProducts();
            }}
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
        <div className={TOOLBAR}>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search products"
          />
          <select
            aria-label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={FILTER_SELECT}
          >
            <option value="all">All categories</option>
            {categories.map((name) => (
              <option key={name} value={name}>
                {name.charAt(0).toUpperCase() + name.slice(1)}
              </option>
            ))}
          </select>
          <select
            aria-label="Stock"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className={FILTER_SELECT}
          >
            <option value="all">Any stock</option>
            <option value="low">Low or out of stock</option>
            <option value="out">Out of stock</option>
          </select>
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
                      {product.category}
                    </td>
                    <td
                      className={`${TD} hidden text-right font-medium text-gray-900 tabular-nums sm:table-cell`}
                    >
                      {formatCurrency(product.price)}
                    </td>
                    <td className={TD}>
                      <StockBadge stock={product.stock} />
                    </td>
                    <td className={`${TD} text-right whitespace-nowrap`}>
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
