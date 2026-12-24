"use client";

import type { ReactNode } from "react";

// A modal dialog that is open for as long as it is rendered. Escape calls
// onClose, so the parent has to stop rendering it there.
export default function Dialog({
  labelledBy,
  onClose,
  className = "max-w-md",
  children,
}: {
  labelledBy: string;
  onClose: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <dialog
      ref={(dialog) => {
        if (dialog && !dialog.open) dialog.showModal();
      }}
      onClose={onClose}
      aria-labelledby={labelledBy}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto overscroll-contain rounded-2xl bg-white text-gray-900 shadow-xl backdrop:bg-gray-900/50 ${className}`}
    >
      {children}
    </dialog>
  );
}
