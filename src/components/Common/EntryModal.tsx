"use client";

import {
  type ReactNode,
  useEffect,
} from "react";
import { createPortal } from "react-dom";

type Props = {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: "medium" | "large";
};

export default function EntryModal({
  isOpen,
  title,
  onClose,
  children,
  size = "medium",
}: Props) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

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
      document.body.style.overflow =
        previousOverflow;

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

  const widthClass =
    size === "large"
      ? "max-w-6xl"
      : "max-w-4xl";

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-modal-title"
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <section
        className={`flex max-h-[92vh] w-full ${widthClass} flex-col overflow-hidden rounded-xl bg-white shadow-2xl`}
      >
        <header className="flex shrink-0 items-center justify-between border-b bg-white px-5 py-4">
          <h2
            id="entry-modal-title"
            className="text-xl font-bold text-gray-900"
          >
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close entry window"
            className="cursor-pointer rounded-md px-3 py-1 text-2xl leading-none text-gray-500 hover:bg-gray-100 hover:text-gray-900"
          >
            ×
          </button>
        </header>

        <div className="overflow-y-auto bg-gray-50 p-3 sm:p-5">
          {children}
        </div>
      </section>
    </div>,
    document.body,
  );
}
