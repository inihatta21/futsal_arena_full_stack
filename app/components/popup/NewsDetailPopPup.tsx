"use client";

import { cn } from "@/app/helper/util";
import { useEffect } from "react";
import { usePopupTransition } from "./usePopupTransition";

export default function NewsDetailPopPup({
  judul,
  informasi,
  onClose,
}: {
  judul: string;
  informasi: string;
  onClose: () => void;
}) {
  const { isClosing, requestClose } = usePopupTransition(onClose);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") requestClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [requestClose]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-50",
        "flex items-center justify-center overflow-y-auto",
        "bg-black/70 p-4",
      )}
      data-popup-overlay
      data-popup-closing={isClosing || undefined}
      onClick={requestClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="news-detail-title"
        className={cn(
          "max-h-[calc(100dvh-2rem)] w-full max-w-[640px] overflow-y-auto",
          "rounded-[18px] border border-white bg-(--color-black-sec)",
          "p-[20px] sm:p-[30px]",
        )}
        data-popup-panel
        onClick={(event) => event.stopPropagation()}
      >
        <div className={cn("mb-[18px] flex items-start justify-between gap-4")}>
          <h2
            id="news-detail-title"
            className={cn(
              "font-calistoga text-[20px] text-(--color-lime)",
              "sm:text-[26px]",
            )}
          >
            {judul}
          </h2>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Tutup detail berita"
            className={cn(
              "shrink-0 cursor-pointer rounded-full border border-white",
              "px-[10px] py-[4px] text-[20px] leading-none text-white",
              "hover:bg-white/10",
            )}
          >
            ×
          </button>
        </div>
        <p
          className={cn(
            "whitespace-pre-wrap break-words text-[14px] leading-7 text-white",
            "sm:text-[16px]",
          )}
        >
          {informasi}
        </p>
      </section>
    </div>
  );
}
