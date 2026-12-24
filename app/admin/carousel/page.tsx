"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { Loader2, Pencil, Plus, Trash2, Upload } from "lucide-react";
import toast from "react-hot-toast";
import CustomAlert from "../components/CustomAlert";
import Modal from "../components/Modal";
import { SlidesSkeleton } from "../components/skeletons";
import {
  Badge,
  CHECKBOX,
  DELETE_ICON_BUTTON,
  EmptyState,
  Field,
  ICON_BUTTON,
  INPUT,
  LoadError,
  PANEL,
  PRIMARY_BUTTON,
  PageHeader,
  SECONDARY_BUTTON,
} from "../components/ui";
import { useCustomAlert } from "../hooks/useCustomAlert";

interface Slide {
  _id: string;
  title: string;
  subtitle?: string;
  image: string;
  link?: string;
  order: number;
  isActive: boolean;
}

const EMPTY = {
  title: "",
  subtitle: "",
  image: "",
  link: "",
  order: 0,
  isActive: true,
};

const MAX_BYTES = 5 * 1024 * 1024;

// The API answers with { error, details } when something goes wrong
const readError = async (response: Response, fallback: string) => {
  const data = await response.json().catch(() => null);
  return data?.details || data?.error || fallback;
};

function SlideForm({
  slide,
  onClose,
  onSaved,
}: {
  slide: Slide | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState(
    slide
      ? {
          title: slide.title,
          subtitle: slide.subtitle ?? "",
          image: slide.image,
          link: slide.link ?? "",
          order: slide.order,
          isActive: slide.isActive,
        }
      : EMPTY
  );
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const update = (changes: Partial<typeof EMPTY>) =>
    setForm((prev) => ({ ...prev, ...changes }));

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > MAX_BYTES) {
      toast.error("The image must be smaller than 5 MB");
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/upload", { method: "POST", body });
      if (!response.ok) {
        toast.error(await readError(response, "Could not upload the image"));
        return;
      }
      const { data } = await response.json();
      update({ image: data.url });
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Could not upload the image");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.image) {
      toast.error("Please upload an image");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(
        slide ? `/api/admin/carousel/${slide._id}` : "/api/admin/carousel",
        {
          method: slide ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      if (!response.ok) {
        toast.error(await readError(response, "Could not save the slide"));
        return;
      }
      toast.success(slide ? "Slide updated" : "Slide added");
      onSaved();
    } catch (error) {
      console.error("Error saving slide:", error);
      toast.error("Could not save the slide");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={slide ? "Edit slide" : "Add slide"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <p className="mb-1.5 text-sm font-medium text-gray-900">
            Image{" "}
            <span aria-hidden="true" className="text-rose-600">
              *
            </span>
          </p>
          {form.image && (
            <Image
              src={form.image}
              alt="Slide preview"
              width={640}
              height={280}
              unoptimized
              className="mb-3 aspect-[16/7] w-full rounded-lg bg-gray-100 object-cover"
            />
          )}
          <label
            className={`${SECONDARY_BUTTON} cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-rose-600`}
          >
            {uploading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Upload size={16} />
            )}
            {uploading
              ? "Uploading"
              : form.image
                ? "Change image"
                : "Upload image"}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={uploading}
              className="sr-only"
            />
          </label>
        </div>

        <Field label="Title" required>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => update({ title: e.target.value })}
            className={INPUT}
          />
        </Field>
        <Field label="Subtitle">
          <input
            type="text"
            value={form.subtitle}
            onChange={(e) => update({ subtitle: e.target.value })}
            className={INPUT}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Link" hint="Page that opens when the slide is clicked.">
            <input
              type="text"
              value={form.link}
              onChange={(e) => update({ link: e.target.value })}
              placeholder="/men"
              className={INPUT}
            />
          </Field>
          <Field label="Display order" hint="Lower numbers come first.">
            <input
              type="number"
              required
              value={Number.isNaN(form.order) ? "" : form.order}
              onChange={(e) => update({ order: parseInt(e.target.value) })}
              className={INPUT}
            />
          </Field>
        </div>
        <label className="flex min-h-10 items-center gap-2.5 text-sm font-medium text-gray-900">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => update({ isActive: e.target.checked })}
            className={CHECKBOX}
          />
          Show on the home page
        </label>

        <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className={PRIMARY_BUTTON}
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            {saving ? "Saving" : slide ? "Save changes" : "Add slide"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function CarouselPage() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState<Slide | "new" | null>(null);
  const { isOpen, config, showConfirm, closeAlert, handleConfirm } =
    useCustomAlert();

  const fetchSlides = async () => {
    try {
      const response = await fetch("/api/admin/carousel");
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setSlides(await response.json());
      setFailed(false);
    } catch (error) {
      console.error("Error fetching slides:", error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlides();
  }, []);

  const deleteSlide = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/carousel/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        toast.error(await readError(response, "Could not delete the slide"));
        return;
      }
      toast.success("Slide deleted");
      fetchSlides();
    } catch (error) {
      console.error("Error deleting slide:", error);
      toast.error("Could not delete the slide");
    }
  };

  const confirmDelete = (slide: Slide) =>
    showConfirm(
      {
        title: "Delete this slide?",
        message: `${slide.title} will be removed from the home page. This can't be undone.`,
        confirmText: "Delete",
      },
      () => deleteSlide(slide._id)
    );

  return (
    <>
      <PageHeader
        title="Carousel"
        description="The slides at the top of your home page."
      >
        <button
          type="button"
          onClick={() => setEditing("new")}
          className={PRIMARY_BUTTON}
        >
          <Plus size={16} />
          Add slide
        </button>
      </PageHeader>

      <CustomAlert
        {...config}
        isOpen={isOpen}
        onClose={closeAlert}
        onConfirm={handleConfirm}
      />
      {editing && (
        <SlideForm
          slide={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            fetchSlides();
          }}
        />
      )}

      {loading ? (
        <SlidesSkeleton />
      ) : failed || slides.length === 0 ? (
        <div className={PANEL}>
          {failed ? (
            <LoadError
              message="Could not load slides."
              onRetry={() => {
                setLoading(true);
                fetchSlides();
              }}
            />
          ) : (
            <EmptyState
              title="No slides yet"
              hint="Add one to feature it on your home page."
            />
          )}
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {slides.map((slide) => (
            <li
              key={slide._id}
              className={`${PANEL} flex flex-col overflow-hidden`}
            >
              {slide.image ? (
                <Image
                  src={slide.image}
                  alt=""
                  width={640}
                  height={280}
                  unoptimized
                  className="aspect-[16/7] w-full bg-gray-100 object-cover"
                />
              ) : (
                <div className="flex aspect-[16/7] items-center justify-center bg-gray-100 text-sm text-gray-500">
                  No image
                </div>
              )}
              <div className="flex-1 p-4 pb-2">
                <p className="font-medium text-gray-900">{slide.title}</p>
                {slide.subtitle && (
                  <p className="mt-0.5 text-sm text-gray-600">
                    {slide.subtitle}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3 px-4 pb-3 text-sm text-gray-600">
                <Badge tone={slide.isActive ? "green" : "gray"}>
                  {slide.isActive ? "Active" : "Hidden"}
                </Badge>
                <span className="flex-1">Order {slide.order}</span>
                <span className="-mr-2 flex">
                  <button
                    type="button"
                    onClick={() => setEditing(slide)}
                    aria-label={`Edit ${slide.title}`}
                    title="Edit"
                    className={ICON_BUTTON}
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => confirmDelete(slide)}
                    aria-label={`Delete ${slide.title}`}
                    title="Delete"
                    className={DELETE_ICON_BUTTON}
                  >
                    <Trash2 size={18} />
                  </button>
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
