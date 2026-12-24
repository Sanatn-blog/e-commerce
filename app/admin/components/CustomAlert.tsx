"use client";

import { useEffect, useRef } from "react";
import { DANGER_BUTTON, PRIMARY_BUTTON, SECONDARY_BUTTON } from "./ui";

interface AlertDialogProps {
  onClose: () => void;
  onConfirm?: () => void;
  title: string;
  message: string;
  type?: "success" | "error" | "warning" | "info" | "confirm";
  confirmText?: string;
  cancelText?: string;
}

function AlertDialog({
  onClose,
  onConfirm,
  title,
  message,
  type = "info",
  confirmText = "OK",
  cancelText = "Cancel",
}: AlertDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby="alert-title"
      aria-describedby="alert-message"
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-6 text-gray-900 shadow-xl backdrop:bg-gray-900/50"
    >
      <h2 id="alert-title" className="text-base font-semibold">
        {title}
      </h2>
      <p
        id="alert-message"
        className="mt-2 text-sm break-words whitespace-pre-line text-gray-600"
      >
        {message}
      </p>
      <div className="mt-6 flex justify-end gap-2">
        {type === "confirm" && onConfirm ? (
          <>
            <button type="button" onClick={close} className={SECONDARY_BUTTON}>
              {cancelText}
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm();
                close();
              }}
              className={DANGER_BUTTON}
            >
              {confirmText}
            </button>
          </>
        ) : (
          <button type="button" onClick={close} className={PRIMARY_BUTTON}>
            {confirmText}
          </button>
        )}
      </div>
    </dialog>
  );
}

export default function CustomAlert({
  isOpen,
  ...props
}: AlertDialogProps & { isOpen: boolean }) {
  return isOpen ? <AlertDialog {...props} /> : null;
}
