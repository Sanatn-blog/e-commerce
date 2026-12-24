"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Upload, X } from "lucide-react";
import toast from "react-hot-toast";
import { refreshAdminCounts } from "../../components/AdminSidebar";
import Card from "../../components/Card";
import {
  Field,
  INPUT,
  LoadError,
  Loading,
  PANEL,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  TEXTAREA,
} from "../../components/ui";

interface Category {
  _id: string;
  name: string;
  slug: string;
  parentCategory?: { _id: string; name: string };
}

interface ProductImage {
  public_id: string;
  url: string;
}

const COMMON_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

const EMPTY = {
  name: "",
  description: "",
  price: "",
  originalPrice: "",
  category: "",
  stock: "",
  sizes: [] as string[],
  colors: [] as string[],
  images: [] as ProductImage[],
};

const uploadImage = async (file: File): Promise<ProductImage> => {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch("/api/upload", { method: "POST", body });
  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error || "Could not upload an image.");
  }
  return result.data;
};

function Thumbnail({ url, onRemove }: { url: string; onRemove: () => void }) {
  return (
    <li className="relative">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt=""
        className="aspect-square w-full rounded-lg border border-gray-200 bg-gray-100 object-cover"
      />
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove image"
        title="Remove"
        className="absolute top-1.5 right-1.5 flex size-9 items-center justify-center rounded-full bg-white text-gray-700 shadow transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-rose-600"
      >
        <X size={16} />
      </button>
    </li>
  );
}

// A text box that adds to a list, with the added values shown below it
function TagInput({
  label,
  placeholder,
  values,
  shown = values,
  onChange,
}: {
  label: string;
  placeholder: string;
  values: string[];
  shown?: string[];
  onChange: (values: string[]) => void;
}) {
  const [text, setText] = useState("");

  const add = () => {
    const value = text.trim();
    if (value && !values.includes(value)) onChange([...values, value]);
    setText("");
  };

  return (
    <div>
      <div className="flex gap-2">
        <input
          type="text"
          aria-label={label}
          placeholder={placeholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          className={INPUT}
        />
        <button type="button" onClick={add} className={SECONDARY_BUTTON}>
          Add
        </button>
      </div>
      {shown.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {shown.map((value) => (
            <li
              key={value}
              className="flex items-center rounded-full bg-gray-100 pl-3 text-sm text-gray-800"
            >
              {value}
              <button
                type="button"
                onClick={() => onChange(values.filter((v) => v !== value))}
                aria-label={`Remove ${value}`}
                className="flex size-8 items-center justify-center rounded-full text-gray-500 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-rose-600"
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Adds a product, or edits the one with productId
export default function ProductForm({ productId }: { productId?: string }) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [newImages, setNewImages] = useState<{ file: File; url: string }[]>([]);
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [loading, setLoading] = useState(!!productId);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState<"" | "Uploading images" | "Saving">("");

  const update = (changes: Partial<typeof EMPTY>) =>
    setForm((prev) => ({ ...prev, ...changes }));

  const fetchProduct = async () => {
    try {
      const response = await fetch(`/api/products/${productId}`);
      const { success, product, error } = await response.json();
      if (!success) {
        setLoadError(error || "Could not load this product.");
        return;
      }
      setLoadError("");
      setForm({
        name: product.name ?? "",
        description: product.description ?? "",
        price: String(product.price ?? ""),
        originalPrice: product.originalPrice
          ? String(product.originalPrice)
          : "",
        category: product.category ?? "",
        stock: String(product.stock ?? 0),
        sizes: product.sizes ?? [],
        colors: product.colors ?? [],
        images: (product.images ?? []).filter(
          (image: ProductImage) => image?.url && image?.public_id
        ),
      });
    } catch (error) {
      console.error("Error fetching product:", error);
      setLoadError("Could not load this product.");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/admin/categories");
      const result = await response.json();
      if (!result.success) throw new Error(result.error);
      setCategories(result.categories);
      // A new product starts in the first category
      if (!productId && result.categories.length > 0) {
        setForm((prev) => ({
          ...prev,
          category: prev.category || result.categories[0].slug,
        }));
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      setCategories([]);
      toast.error("Could not load categories.");
    }
  };

  useEffect(() => {
    fetchCategories();
    if (productId) fetchProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const price = parseFloat(form.price);
  const originalPrice = parseFloat(form.originalPrice);
  const discount =
    price > 0 && originalPrice > price
      ? Number((((originalPrice - price) / originalPrice) * 100).toFixed(2))
      : null;

  const selectImages = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    setNewImages((prev) => [
      ...prev,
      ...files.map((file) => ({ file, url: URL.createObjectURL(file) })),
    ]);
    e.target.value = "";
  };

  const removeNewImage = (url: string) => {
    URL.revokeObjectURL(url);
    setNewImages((prev) => prev.filter((image) => image.url !== url));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    try {
      const images = [...form.images];
      if (newImages.length > 0) {
        setSaving("Uploading images");
        for (const { file } of newImages) images.push(await uploadImage(file));
      }

      setSaving("Saving");
      const response = await fetch(
        productId ? `/api/products/${productId}` : "/api/products",
        {
          method: productId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            price,
            // null, not undefined, so that clearing it on an old product saves
            originalPrice: form.originalPrice ? originalPrice : null,
            discount,
            stock: parseInt(form.stock),
            images,
          }),
        }
      );
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error || "Could not save the product.");
      }

      toast.success(productId ? "Product updated" : "Product added");
      refreshAdminCounts();
      router.push("/admin/products");
    } catch (error) {
      console.error("Error saving product:", error);
      toast.error(
        error instanceof Error ? error.message : "Could not save the product."
      );
      setSaving("");
    }
  };

  if (loading || loadError) {
    return (
      <div className={PANEL}>
        {loading ? (
          <Loading label="Loading product" />
        ) : (
          <LoadError
            message={loadError}
            onRetry={() => {
              setLoading(true);
              fetchProduct();
            }}
          />
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Card title="Details">
        <div className="space-y-4">
          <Field label="Name" required>
            <input
              type="text"
              required
              maxLength={100}
              value={form.name}
              onChange={(e) => update({ name: e.target.value })}
              className={INPUT}
            />
          </Field>
          <Field label="Description" required>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => update({ description: e.target.value })}
              className={TEXTAREA}
            />
          </Field>
          <Field label="Category" required className="sm:max-w-sm">
            <select
              required
              value={form.category}
              onChange={(e) => update({ category: e.target.value })}
              disabled={!categories}
              className={INPUT}
            >
              <option value="">
                {!categories
                  ? "Loading categories"
                  : categories.length === 0
                    ? "No categories available"
                    : "Select a category"}
              </option>
              {/* Keep a category that is no longer in the list selected */}
              {form.category &&
                !categories?.some((c) => c.slug === form.category) && (
                  <option value={form.category}>{form.category}</option>
                )}
              {categories?.map((category) => (
                <option key={category._id} value={category.slug}>
                  {category.parentCategory
                    ? `${category.parentCategory.name} > ${category.name}`
                    : category.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </Card>

      <Card title="Price and stock">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field
            label="Selling price (₹)"
            required
            hint="What the customer pays."
          >
            <input
              type="number"
              inputMode="decimal"
              required
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => update({ price: e.target.value })}
              className={INPUT}
            />
          </Field>
          <Field
            label="Original price (₹)"
            hint={
              discount
                ? `Customers see ${discount}% off.`
                : "Set it above the selling price to show a discount."
            }
          >
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={form.originalPrice}
              onChange={(e) => update({ originalPrice: e.target.value })}
              className={INPUT}
            />
          </Field>
          <Field label="Stock" required hint="Units you have to sell.">
            <input
              type="number"
              inputMode="numeric"
              required
              min="0"
              value={form.stock}
              onChange={(e) => update({ stock: e.target.value })}
              className={INPUT}
            />
          </Field>
        </div>
      </Card>

      <Card title="Images" description="The first image is the main one.">
        {form.images.length + newImages.length > 0 && (
          <ul className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {form.images.map((image) => (
              <Thumbnail
                key={image.public_id}
                url={image.url}
                onRemove={() =>
                  update({ images: form.images.filter((i) => i !== image) })
                }
              />
            ))}
            {newImages.map(({ url }) => (
              <Thumbnail
                key={url}
                url={url}
                onRemove={() => removeNewImage(url)}
              />
            ))}
          </ul>
        )}
        <label className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed border-gray-300 px-4 py-6 text-center transition-colors focus-within:outline-2 focus-within:outline-rose-600 hover:border-gray-400 hover:bg-gray-50">
          <Upload size={20} className="text-gray-500" />
          <span className="text-sm font-medium text-gray-900">
            Choose images
          </span>
          <span className="text-xs text-gray-600">JPG, PNG or WebP</span>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={selectImages}
            className="sr-only"
          />
        </label>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Sizes">
          <div className="mb-3 flex flex-wrap gap-2">
            {COMMON_SIZES.map((size) => {
              const selected = form.sizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    update({
                      sizes: selected
                        ? form.sizes.filter((s) => s !== size)
                        : [...form.sizes, size],
                    })
                  }
                  className={`h-10 min-w-12 rounded-lg border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 ${
                    selected
                      ? "border-gray-900 bg-gray-900 text-white"
                      : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
          <TagInput
            label="Other size"
            placeholder="Other size, such as 42"
            values={form.sizes}
            shown={form.sizes.filter((s) => !COMMON_SIZES.includes(s))}
            onChange={(sizes) => update({ sizes })}
          />
        </Card>
        <Card title="Colors">
          <TagInput
            label="Color"
            placeholder="Color, such as Navy"
            values={form.colors}
            onChange={(colors) => update({ colors })}
          />
        </Card>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Link href="/admin/products" className={SECONDARY_BUTTON}>
          Cancel
        </Link>
        <button type="submit" disabled={!!saving} className={PRIMARY_BUTTON}>
          {saving && <Loader2 size={16} className="animate-spin" />}
          {saving || (productId ? "Save changes" : "Add product")}
        </button>
      </div>
    </form>
  );
}
