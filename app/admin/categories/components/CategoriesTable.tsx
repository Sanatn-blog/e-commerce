"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CornerDownRight, Pencil, RefreshCw, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { categorySlugs } from "@/lib/productCategories";
import CustomAlert from "../../components/CustomAlert";
import { TableSkeleton } from "../../components/skeletons";
import {
  DELETE_ICON_BUTTON,
  EmptyState,
  FilterTabs,
  ICON_BUTTON,
  LoadError,
  PANEL,
  ROW,
  SECONDARY_BUTTON,
  SearchInput,
  Switch,
  TABLE_HEAD,
  TD,
  TH,
  TOOLBAR,
  plural,
} from "../../components/ui";
import { useCustomAlert } from "../../hooks/useCustomAlert";

interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  parentCategory?: { _id: string; name: string };
  isActive: boolean;
  order: number;
  createdAt: string;
  products: number;
}

const TABS: {
  value: string;
  label: string;
  includes: (category: Category) => boolean;
}[] = [
  { value: "all", label: "All", includes: () => true },
  { value: "active", label: "Active", includes: (c) => c.isActive },
  { value: "inactive", label: "Inactive", includes: (c) => !c.isActive },
  { value: "empty", label: "No products", includes: (c) => c.products === 0 },
];

/** Puts subcategories right after their parent, keeping the display order */
const withChildren = (categories: Category[]) => {
  const sorted = new Set<Category>();
  const add = (category: Category) => {
    if (sorted.has(category)) return;
    sorted.add(category);
    categories
      .filter((c) => c.parentCategory?._id === category._id)
      .forEach(add);
  };
  categories.filter((c) => !c.parentCategory).forEach(add);
  // Two categories set as each other's parent have no main category above them
  categories.forEach(add);
  return [...sorted];
};

export default function CategoriesTable() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [tab, setTab] = useState("all");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());
  const { isOpen, config, showConfirm, closeAlert, handleConfirm } =
    useCustomAlert();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/admin/categories");
      const data = await response.json();
      if (!data.success) throw new Error(data.error);
      setCategories(data.categories);
      setFailed(false);
    } catch (error) {
      console.error("Error fetching categories:", error);
      setFailed(true);
      toast.error("Could not load categories");
    } finally {
      setLoading(false);
    }
  };

  const refresh = () => {
    setLoading(true);
    fetchCategories();
  };

  const handleDelete = ({ _id: id, name, products }: Category) => {
    showConfirm(
      {
        title: "Delete this category?",
        message: `${name} will be removed. ${
          products > 0
            ? `Its ${plural(products, "product")} will stay in your catalog, but without a category page. `
            : ""
        }A category that still has subcategories can't be deleted.`,
        confirmText: "Delete",
      },
      async () => {
        const loadingToast = toast.loading("Deleting category...");
        try {
          const response = await fetch(`/api/admin/categories/${id}`, {
            method: "DELETE",
          });
          const data = await response.json();
          if (data.success) {
            toast.success("Category deleted", { id: loadingToast });
            fetchCategories();
          } else {
            toast.error(data.error || "Failed to delete category", {
              id: loadingToast,
              duration: 4000,
            });
          }
        } catch (error) {
          console.error("Error deleting category:", error);
          toast.error("Failed to delete category", { id: loadingToast });
        }
      }
    );
  };

  const toggleActive = async (id: string, currentStatus: boolean) => {
    const loadingToast = toast.loading("Updating status...");
    setSavingId(id);
    try {
      const response = await fetch(`/api/admin/categories/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !currentStatus }),
      });
      const data = await response.json();
      if (data.success) {
        toast.success(
          currentStatus ? "Category deactivated" : "Category activated",
          { id: loadingToast }
        );
        fetchCategories();
      } else {
        toast.error(data.error || "Failed to update category", {
          id: loadingToast,
        });
      }
    } catch (error) {
      console.error("Error updating category:", error);
      toast.error("Failed to update category", { id: loadingToast });
    } finally {
      setSavingId(null);
    }
  };

  const query = searchTerm.trim().toLowerCase();
  const matching = withChildren(categories).filter((category) =>
    `${category.name} ${category.slug}`.toLowerCase().includes(query)
  );
  const filteredCategories = matching.filter(
    TABS.find(({ value }) => value === tab)!.includes
  );

  const describe = (category: Category) => {
    if (category.parentCategory) {
      return `Subcategory of ${category.parentCategory.name}`;
    }
    const children = categories.filter(
      (c) => c.parentCategory?._id === category._id
    ).length;
    return children > 0
      ? plural(children, "subcategory", "subcategories")
      : "Main category";
  };

  if (categories.length === 0) {
    return (
      <div className={PANEL}>
        {loading ? (
          <TableSkeleton
            label="Loading categories"
            tabs={4}
            filters={0}
            columns={[
              { cell: "image" },
              { cell: "text", className: "hidden xl:table-cell" },
              { cell: "text", className: "hidden sm:table-cell" },
              { cell: "text", className: "hidden md:table-cell" },
              { cell: "badge" },
              { cell: "action" },
            ]}
          />
        ) : failed ? (
          <LoadError message="Could not load categories." onRetry={refresh} />
        ) : (
          <EmptyState
            title="No categories yet"
            hint="Add one to group the products in your store."
          />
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
          label="Filter categories"
          value={tab}
          onChange={setTab}
          tabs={TABS.map(({ value, label, includes }) => ({
            value,
            label,
            count: matching.filter(includes).length,
          }))}
        />
        <div className={TOOLBAR}>
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search categories"
          />
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            aria-label="Refresh categories"
            title="Refresh"
            className={`${ICON_BUTTON} max-sm:hidden`}
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
        {filteredCategories.length === 0 ? (
          <EmptyState title="No categories match your filters">
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setTab("all");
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
                  <th className={TH}>Category</th>
                  <th className={`${TH} hidden xl:table-cell`}>Slug</th>
                  <th className={`${TH} hidden sm:table-cell`}>Products</th>
                  <th className={`${TH} hidden md:table-cell`}>Order</th>
                  <th className={TH}>Status</th>
                  <th className={TH}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCategories.map((category) => (
                  <tr key={category._id} className={ROW}>
                    <td className={TD}>
                      <div className="flex items-center gap-3">
                        {category.parentCategory && (
                          <CornerDownRight
                            size={18}
                            className="ml-1 shrink-0 text-gray-400 sm:ml-4"
                          />
                        )}
                        {category.image && !imageErrors.has(category._id) ? (
                          <Image
                            src={category.image}
                            alt=""
                            width={48}
                            height={48}
                            className="size-12 shrink-0 rounded-lg bg-gray-100 object-cover"
                            unoptimized
                            onError={() =>
                              setImageErrors((prev) =>
                                new Set(prev).add(category._id)
                              )
                            }
                          />
                        ) : (
                          <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-center text-[10px] leading-tight text-gray-500">
                            {category.image ? "Image missing" : "No image"}
                          </div>
                        )}
                        <div className="min-w-0">
                          <Link
                            href={`/admin/categories/edit/${category._id}`}
                            className="rounded font-medium text-gray-900 hover:text-rose-700 hover:underline focus-visible:outline-2 focus-visible:outline-rose-600"
                          >
                            {category.name}
                          </Link>
                          <p className="text-xs text-gray-500">
                            {describe(category)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className={`${TD} hidden xl:table-cell`}>
                      {category.slug}
                    </td>
                    <td className={`${TD} hidden tabular-nums sm:table-cell`}>
                      {category.products > 0 ? (
                        <Link
                          href={`/admin/products?category=${encodeURIComponent(categorySlugs(category.slug)[0])}`}
                          className="rounded text-rose-700 hover:text-rose-800 hover:underline focus-visible:outline-2 focus-visible:outline-rose-600"
                        >
                          {plural(category.products, "product")}
                        </Link>
                      ) : (
                        <span className="text-gray-500">None</span>
                      )}
                    </td>
                    <td className={`${TD} hidden tabular-nums md:table-cell`}>
                      {category.order}
                    </td>
                    <td className={TD}>
                      <Switch
                        checked={category.isActive}
                        disabled={savingId === category._id}
                        onChange={() =>
                          toggleActive(category._id, category.isActive)
                        }
                        label={`${category.name} is active`}
                      />
                    </td>
                    <td className={`${TD} text-right whitespace-nowrap`}>
                      <Link
                        href={`/admin/categories/edit/${category._id}`}
                        aria-label={`Edit ${category.name}`}
                        title="Edit"
                        className={`${ICON_BUTTON} max-sm:hidden`}
                      >
                        <Pencil size={18} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(category)}
                        aria-label={`Delete ${category.name}`}
                        title="Delete"
                        className={DELETE_ICON_BUTTON}
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
