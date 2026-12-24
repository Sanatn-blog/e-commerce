"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Upload } from "lucide-react";
import toast from "react-hot-toast";
import Card from "../components/Card";
import {
  Field,
  INPUT,
  PRIMARY_BUTTON,
  PageHeader,
  SECONDARY_BUTTON,
} from "../components/ui";

function PasswordField({
  label,
  hint,
  value,
  onChange,
  autoComplete,
  required,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  required?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Field label={label} hint={hint} required={required}>
        <input
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${INPUT} pr-11`}
        />
      </Field>
      {/* Sits over the end of the input, below the 26px label */}
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
        className="absolute top-6.5 right-0 flex h-11 w-11 items-center justify-center rounded-lg text-gray-500 transition-colors hover:text-gray-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rose-600 sm:h-10"
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

export default function AdminSettingsPage() {
  const router = useRouter();
  const [authModalImage, setAuthModalImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Change credentials state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingCredentials, setChangingCredentials] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/admin/settings");
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/e-admin/login");
          return;
        }
        throw new Error("Failed to fetch settings");
      }
      const data = await res.json();
      const authImageSetting = data.settings.find(
        (s: { key: string }) => s.key === "authModalImage"
      );
      if (authImageSetting) {
        setAuthModalImage(authImageSetting.value);
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      const data = await res.json();
      const imageUrl = data.data?.url || data.url || data.data?.secure_url;
      if (imageUrl) {
        setAuthModalImage(imageUrl);
        toast.success("Image uploaded. Save to use it.");
      } else {
        throw new Error("No URL in response");
      }
    } catch (error) {
      toast.error("Could not upload the image");
      console.error("Upload error:", error);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: "authModalImage",
          value: authModalImage,
        }),
      });

      if (!res.ok) throw new Error("Failed to save settings");

      toast.success("Login image saved");
    } catch (error) {
      toast.error("Could not save the image");
      console.error("Save error:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleChangeCredentials = async (e: FormEvent) => {
    e.preventDefault();

    if (!newEmail && !newPassword) {
      toast.error("Enter a new email or a new password");
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (newPassword && newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }

    setChangingCredentials(true);

    try {
      const res = await fetch("/api/admin/change-credentials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newEmail: newEmail || undefined,
          newPassword: newPassword || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to update credentials");
        return;
      }

      toast.success("Login details updated");
      setCurrentPassword("");
      setNewEmail("");
      setNewPassword("");
      setConfirmPassword("");

      if (newEmail) {
        setTimeout(() => {
          router.push("/e-admin/login");
        }, 2000);
      }
    } catch (error) {
      toast.error("Failed to update credentials");
      console.error("Change credentials error:", error);
    } finally {
      setChangingCredentials(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Settings"
        description="Your admin login and how the store looks."
      />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card
          title="Admin login"
          description="Change your email, your password or both."
        >
          <form onSubmit={handleChangeCredentials} className="space-y-4">
            <PasswordField
              label="Current password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={setCurrentPassword}
            />
            <Field label="New email" hint="Leave empty to keep your email.">
              <input
                type="email"
                autoComplete="off"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className={INPUT}
              />
            </Field>
            <PasswordField
              label="New password"
              hint="At least 6 characters. Leave empty to keep your password."
              autoComplete="new-password"
              value={newPassword}
              onChange={setNewPassword}
            />
            {newPassword && (
              <PasswordField
                label="Confirm new password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={setConfirmPassword}
              />
            )}
            <div className="flex justify-end border-t border-gray-200 pt-4">
              <button
                type="submit"
                disabled={changingCredentials}
                className={PRIMARY_BUTTON}
              >
                {changingCredentials && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                {changingCredentials ? "Updating" : "Update login"}
              </button>
            </div>
          </form>
        </Card>

        <Card
          title="Login image"
          description="Shown beside the form when customers sign in."
        >
          <div className="space-y-4">
            {authModalImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={authModalImage}
                alt="Current login image"
                className="h-64 w-full rounded-lg border border-gray-200 bg-gray-100 object-cover"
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
              {uploading ? "Uploading" : "Upload image"}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
                className="sr-only"
              />
            </label>
            <Field label="Or use an image link">
              <input
                type="url"
                value={authModalImage}
                onChange={(e) => setAuthModalImage(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className={INPUT}
              />
            </Field>
            <div className="flex justify-end border-t border-gray-200 pt-4">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || !authModalImage || uploading}
                className={PRIMARY_BUTTON}
              >
                {saving && <Loader2 size={16} className="animate-spin" />}
                {saving ? "Saving" : "Save image"}
              </button>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
