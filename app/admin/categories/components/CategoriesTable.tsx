"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import CustomAlert from "../../components/CustomAlert";
import { TableSkeleton } from "../../components/skeletons";
import {
  DELETE_ICON_BUTTON,
  EmptyState,
  ICON_BUTTON,
  LoadError,
  PANEL,
  ROW,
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
}

export default function CategoriesTable() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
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
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, categoryName: string) => {
    showConfirm(
      {
        title: "Delete this category?",
        message: `${categoryName} will be removed. A category that still has subcategories can't be deleted.`,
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
    }
  };

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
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

  if (loading || failed) {
    return (
      <div className={PANEL}>
        {loading ? (
          <TableSkeleton
            label="Loading categories"
            filters={0}
            columns={[
              { cell: "image" },
              { cell: "text", className: "hidden lg:table-cell" },
              { cell: "text", className: "hidden md:table-cell" },
              { cell: "badge" },
              { cell: "action" },
            ]}
          />
        ) : (
          <LoadError
            message="Could not load categories."
            onRetry={() => {
              setLoading(true);
              fetchCategories();
            }}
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
        <div className={TOOLBAR}>
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search categories"
          />
        </div>
        {filteredCategories.length === 0 ? (
          <EmptyState
            title={
              categories.length === 0
                ? "No categories yet"
                : "No categories match your search"
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className={TABLE_HEAD}>
                <tr>
                  <th className={TH}>Category</th>
                  <th className={`${TH} hidden lg:table-cell`}>Slug</th>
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
                    <td className={`${TD} hidden lg:table-cell`}>
                      {category.slug}
                    </td>
                    <td className={`${TD} hidden tabular-nums md:table-cell`}>
                      {category.order}
                    </td>
                    <td className={TD}>
                      <Switch
                        checked={category.isActive}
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
                        onClick={() => handleDelete(category._id, category.name)}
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
