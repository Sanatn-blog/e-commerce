"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { ICON_BUTTON } from "./ui";

// Render it to open it. Escape, the X or a click outside calls onClose
export default function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl flex-col overflow-hidden rounded-xl bg-white p-0 text-gray-900 shadow-xl backdrop:bg-gray-900/50 open:flex"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-gray-200 py-3 pr-3 pl-5">
        <h2 className="text-base font-semibold">{title}</h2>
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className={ICON_BUTTON}
        >
          <X size={20} />
        </button>
      </div>
      <div className="overflow-y-auto p-5">{children}</div>
    </dialog>
  );
}
