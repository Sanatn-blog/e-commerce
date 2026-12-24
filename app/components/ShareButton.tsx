"use client";

import { Share2 } from "lucide-react";
import { useToast } from "@/app/context/ToastContext";
import { FOCUS } from "./formStyles";

export default function ShareButton({ productName }: { productName: string }) {
  const { success, error } = useToast();

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: productName, url });
      } else {
        await navigator.clipboard.writeText(url);
        success("Link copied");
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        error("We couldn't share this product.");
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label="Share this product"
      title="Share"
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 transition-colors hover:border-gray-900 hover:text-gray-900 ${FOCUS}`}
    >
      <Share2 className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
