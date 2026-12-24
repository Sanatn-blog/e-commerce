"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  ERROR_BOX,
  INPUT,
  LABEL,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from "../components/formStyles";
import ImageCropModal from "../components/ImageCropModal";
import { useAuth, type Customer } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

async function post(url: string, body: object, fallbackError: string) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || fallbackError);
  }
}

export default function Profile({ customer }: { customer: Customer }) {
  const { refreshCustomer } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(customer.name ?? "");
  const [phone, setPhone] = useState(customer.phone ?? "");
  const [photo, setPhoto] = useState<string | null>(null);
  const [saving, setSaving] = useState<"details" | "photo" | null>(null);
  const [error, setError] = useState("");

  const save = async (what: "details" | "photo", request: Promise<void>) => {
    setSaving(what);
    setError("");
    try {
      await request;
      await refreshCustomer();
      toast.success(what === "photo" ? "Photo updated" : "Profile saved");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    save(
      "details",
      post(
        "/api/auth/update-profile",
        { name: name.trim(), phone },
        "We couldn't save your profile."
      )
    );
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // So that choosing the same file again still counts as a change
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleCropped = (image: string) => {
    setPhoto(null);
    save(
      "photo",
      post(
        "/api/customer/upload-profile",
        { image },
        "We couldn't save your photo."
      )
    );
  };

  const unchanged =
    name.trim() === (customer.name ?? "") && phone === (customer.phone ?? "");

  return (
    <section
      aria-labelledby="profile-heading"
      className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6"
    >
      <h2
        id="profile-heading"
        className="text-lg font-semibold text-gray-900"
      >
        Profile
      </h2>

      <div className="mt-5 flex items-center gap-4">
        <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-rose-50 text-2xl font-semibold text-rose-700">
          {customer.image ? (
            <Image
              src={customer.image}
              alt="Your photo"
              width={80}
              height={80}
              className="h-full w-full object-cover"
            />
          ) : (
            (customer.name?.trim() || customer.email).charAt(0).toUpperCase()
          )}
        </span>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={saving !== null}
          className={SECONDARY_BUTTON}
        >
          {saving === "photo"
            ? "Saving..."
            : customer.image
            ? "Change photo"
            : "Add a photo"}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          aria-label="Photo"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      <form onSubmit={handleSubmit} className="mt-6 max-w-2xl space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className={LABEL}>
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={INPUT}
              required
            />
          </div>
          <div>
            <label htmlFor="profile-phone" className={LABEL}>
              Mobile number
            </label>
            <input
              id="profile-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              maxLength={10}
              pattern="[0-9]{10}"
              title="Enter a 10-digit mobile number"
              aria-describedby="profile-phone-hint"
              className={INPUT}
              required
            />
            <p
              id="profile-phone-hint"
              className="mt-2 text-sm text-gray-500"
            >
              10 digits, without +91
            </p>
          </div>
        </div>
        <div>
          <p className={LABEL}>Email address</p>
          <p className="wrap-anywhere text-gray-900">{customer.email}</p>
          <p className="mt-1 text-sm text-gray-500">
            You log in with this address, so it can&apos;t be changed here.
          </p>
        </div>

        {error && (
          <p role="alert" className={ERROR_BOX}>
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={saving !== null || unchanged}
          className={PRIMARY_BUTTON}
        >
          {saving === "details" ? "Saving..." : "Save changes"}
        </button>
      </form>

      {photo && (
        <ImageCropModal
          image={photo}
          onCropComplete={handleCropped}
          onClose={() => setPhoto(null)}
        />
      )}
    </section>
  );
}
