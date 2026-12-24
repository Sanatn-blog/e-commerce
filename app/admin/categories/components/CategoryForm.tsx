"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { FormSkeleton } from "../../components/skeletons";
import {
  CHECKBOX,
  Field,
  INPUT,
  LoadError,
  PANEL,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  TEXTAREA,
} from "../../components/ui";

interface CategoryFormProps {
  categoryId?: string;
}

interface Category {
  _id: string;
  name: string;
  slug: string;
  parentCategory?: {
    _id: string;
    name: string;
  };
}

export default function CategoryForm({ categoryId }: CategoryFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!categoryId);
  const [failed, setFailed] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    image: "",
    parentCategory: "",
    isActive: true,
    order: 0,
  });

  useEffect(() => {
    fetchCategories();
    if (categoryId) {
      fetchCategory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryId]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/admin/categories");
      const data = await response.json();
      if (data.success) {
        // Filter out subcategories, only show parent categories
        const parentCategories = data.categories.filter(
          (cat: Category) => !cat.parentCategory
        );
        setCategories(parentCategories);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchCategory = async () => {
    try {
      const response = await fetch(`/api/admin/categories/${categoryId}`);
      const data = await response.json();
      if (!data.success) throw new Error(data.error);
      const category = data.category;
      setFormData({
        name: category.name,
        slug: category.slug,
        description: category.description || "",
        image: category.image || "",
        parentCategory: category.parentCategory?._id || "",
        isActive: category.isActive,
        order: category.order,
      });
      setImagePreview(category.image || "");
      setFailed(false);
    } catch (error) {
      console.error("Error fetching category:", error);
      setFailed(true);
    } finally {
      setFetching(false);
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (name === "name" && !categoryId) {
      setFormData((prev) => ({
        ...prev,
        slug: generateSlug(value),
      }));
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setImageUploading(true);
    const loadingToast = toast.loading("Uploading image...");
    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (data.success) {
        setFormData((prev) => ({ ...prev, image: data.data.url }));
        setImagePreview(data.data.url);
        toast.success("Image uploaded", { id: loadingToast });
      } else {
        toast.error(data.error || "Failed to upload image", {
          id: loadingToast,
        });
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error("Failed to upload image", { id: loadingToast });
    } finally {
      setImageUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const loadingToast = toast.loading(
      categoryId ? "Updating category..." : "Creating category..."
    );

    try {
      const url = categoryId
        ? `/api/admin/categories/${categoryId}`
        : "/api/admin/categories";
      const method = categoryId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (data.success) {
        toast.success(
          categoryId ? "Category updated" : "Category added",
          { id: loadingToast }
        );
        router.push("/admin/categories");
      } else {
        toast.error(data.error || "Failed to save category", {
          id: loadingToast,
        });
      }
    } catch (error) {
      console.error("Error saving category:", error);
      toast.error("Failed to save category", { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  if (fetching || failed) {
    return (
      <div className={PANEL}>
        {fetching ? (
          <FormSkeleton label="Loading category" fields={6} />
        ) : (
          <LoadError
            message="Could not load this category."
            onRetry={() => {
              setFetching(true);
              fetchCategory();
            }}
          />
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={`${PANEL} p-5`}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" required>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="Men's Shoes"
            className={INPUT}
          />
        </Field>
        <Field label="Slug" required hint="Used in the category's web address.">
          <input
            type="text"
            name="slug"
            value={formData.slug}
            onChange={handleChange}
            required
            placeholder="mens-shoes"
            className={INPUT}
          />
        </Field>
        <Field
          label="Parent category"
          hint="Pick one to make this a subcategory."
        >
          <select
            name="parentCategory"
            value={formData.parentCategory}
            onChange={handleChange}
            disabled={loadingCategories}
            className={INPUT}
          >
            <option value="">None (main category)</option>
            {categories
              .filter((cat) => cat._id !== categoryId)
              .map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
          </select>
        </Field>
        <Field label="Display order" hint="Lower numbers come first.">
          <input
            type="number"
            name="order"
            value={formData.order}
            onChange={handleChange}
            className={INPUT}
          />
        </Field>
        <Field label="Description" className="sm:col-span-2">
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            className={TEXTAREA}
          />
        </Field>

        {!formData.parentCategory && (
          <Field label="Image" className="sm:col-span-2">
            {imagePreview && (
              <Image
                src={imagePreview}
                alt="Category image"
                width={160}
                height={160}
                className="mb-3 size-40 rounded-lg border border-gray-200 bg-gray-100 object-cover"
                unoptimized
              />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={imageUploading}
              className="block w-full rounded-lg text-sm text-gray-600 file:mr-3 file:h-10 file:cursor-pointer file:rounded-lg file:border file:border-solid file:border-gray-300 file:bg-white file:px-4 file:text-sm file:font-medium file:text-gray-700 hover:file:bg-gray-50 focus-visible:outline-2 focus-visible:outline-rose-600 disabled:opacity-60"
            />
          </Field>
        )}

        <label className="flex min-h-10 items-center gap-2.5 text-sm font-medium text-gray-900 sm:col-span-2">
          <input
            type="checkbox"
            name="isActive"
            checked={formData.isActive}
            onChange={handleChange}
            className={CHECKBOX}
          />
          Active
        </label>
      </div>

      <div className="mt-5 flex justify-end gap-2 border-t border-gray-200 pt-5">
        <Link href="/admin/categories" className={SECONDARY_BUTTON}>
          Cancel
        </Link>
        <button
          type="submit"
          disabled={loading || imageUploading}
          className={PRIMARY_BUTTON}
        >
          {(loading || imageUploading) && (
            <Loader2 size={16} className="animate-spin" />
          )}
          {imageUploading
            ? "Uploading image"
            : loading
              ? "Saving"
              : categoryId
                ? "Save changes"
                : "Add category"}
        </button>
      </div>
    </form>
  );
}
