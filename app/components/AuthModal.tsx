"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { AuthSteps, type AuthMode } from "./AuthForm";
import Dialog from "./Dialog";
import { FOCUS } from "./formStyles";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  // Set in the admin settings
  const [image, setImage] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => setImage(data.authModalImage || ""))
      .catch((err) => console.error("Failed to load the popup image:", err));
  }, []);

  if (!isOpen) return null;

  return (
    <Dialog
      labelledBy="auth-heading"
      onClose={onClose}
      className={image ? "max-w-md md:max-w-4xl" : "max-w-md"}
    >
      <div className={image ? "md:grid md:min-h-128 md:grid-cols-2" : ""}>
        {image && (
          <div className="relative hidden bg-gray-100 md:block">
            <Image
              src={image}
              alt=""
              fill
              sizes="450px"
              className="object-cover"
            />
          </div>
        )}
        <div className="relative p-6 sm:p-8">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 ${FOCUS}`}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <AuthSteps
            key={mode}
            mode={mode}
            heading="h2"
            onSwitchMode={() =>
              setMode(mode === "login" ? "register" : "login")
            }
            onDone={() => {
              onClose();
              router.refresh();
            }}
          />
        </div>
      </div>
    </Dialog>
  );
}
