"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";

type Props = {
  isOpen: boolean;
  title: string;
  lines: string[];
  onClose: () => void;
};

export default function FeedbackDialog({
  isOpen,
  title,
  lines,
  onClose,
}: Props) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleKeyDown(
      event: KeyboardEvent,
    ) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [isOpen, onClose]);

  if (
    !isOpen ||
    typeof document === "undefined"
  ) {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-70 flex items-center justify-center bg-black/55 p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="feedback-dialog-title"
    >
      <section className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="border-b border-red-200 bg-red-50 px-6 py-5">
          <h2
            id="feedback-dialog-title"
            className="text-2xl font-bold text-red-800"
          >
            {title}
          </h2>
        </div>

        <div className="space-y-3 px-6 py-5">
          {lines.map((line, index) => (
            <p
              key={`${line}-${index}`}
              className={
                index === 0
                  ? "text-lg font-semibold text-gray-900"
                  : "text-base text-gray-700"
              }
            >
              {line}
            </p>
          ))}
        </div>

        <div className="flex justify-end border-t bg-gray-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="cursor-pointer rounded-md bg-red-700 px-5 py-2 font-semibold text-white hover:bg-red-800"
          >
            OK
          </button>
        </div>
      </section>
    </div>,
    document.body,
  );
}
