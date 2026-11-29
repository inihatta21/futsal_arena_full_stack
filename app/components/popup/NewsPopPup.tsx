"use client";

import { cn } from "@/app/helper/util";
import { usePopupTransition } from "./usePopupTransition";

export type NewsFormData = {
  judul: string;
  informasi: string;
};

export default function NewsPopPup({
  mode,
  values,
  isSaving,
  onChange,
  onClose,
  onSubmit,
}: {
  mode: "create" | "edit";
  values: NewsFormData;
  isSaving: boolean;
  onChange: (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  onClose: () => void;
  onSubmit: React.FormEventHandler<HTMLFormElement>;
}) {
  const { isClosing, requestClose } = usePopupTransition(onClose, isSaving);
  const fieldClassName = cn(
    "w-full rounded-[8px] border border-(--color-lime)",
    "bg-white px-[12px] py-[10px] text-[12px] text-black",
    "focus:outline-2 focus:outline-offset-1 focus:outline-(--color-lime)",
    "sm:px-[16px] sm:py-[12px] sm:text-[14px]",
  );
  const labelClassName = cn("text-[11px] font-bold text-black sm:text-[14px]");

  return (
    <div
      className={cn(
        "fixed inset-0 z-50",
        "flex items-center justify-center overflow-y-auto",
        "bg-black/60 p-4",
      )}
      data-popup-overlay
      data-popup-closing={isClosing || undefined}
      onClick={requestClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={mode === "create" ? "Tambah berita" : "Edit berita"}
        className={cn(
          "max-h-[calc(100dvh-2rem)] w-full max-w-[340px] overflow-y-auto sm:max-w-[520px]",
          "rounded-[20px] bg-white",
          "px-[20px] py-[24px] sm:px-[36px] sm:py-[36px]",
        )}
        data-popup-panel
        onClick={(event) => event.stopPropagation()}
      >
        <form className={cn("flex flex-col gap-[14px]")} onSubmit={onSubmit}>
          <h2 className={cn("text-[16px] font-bold text-black sm:text-[20px]")}>
            {mode === "create" ? "Tambah Berita" : "Edit Berita"}
          </h2>

          <div className={cn("flex flex-col gap-[5px]")}>
            <label className={labelClassName} htmlFor="news-title">
              Judul
            </label>
            <input
              id="news-title"
              name="judul"
              value={values.judul}
              onChange={onChange}
              placeholder="Masukkan judul berita"
              required
              maxLength={150}
              className={fieldClassName}
            />
          </div>

          <div className={cn("flex flex-col gap-[5px]")}>
            <label className={labelClassName} htmlFor="news-information">
              Informasi
            </label>
            <textarea
              id="news-information"
              name="informasi"
              value={values.informasi}
              onChange={onChange}
              placeholder="Masukkan informasi berita"
              required
              rows={7}
              className={cn(fieldClassName, "resize-y")}
            />
          </div>

          <div className={cn("mt-[4px] flex gap-[10px]")}>
            <button
              type="submit"
              disabled={isSaving}
              className={cn(
                "cursor-pointer rounded-[7px] bg-(--color-lime)",
                "px-[16px] py-[9px] text-[13px] font-bold text-black",
                "disabled:cursor-not-allowed disabled:opacity-60",
                "sm:px-[24px] sm:py-[12px] sm:text-[15px]",
              )}
            >
              {isSaving
                ? "Menyimpan..."
                : mode === "create"
                  ? "Buat"
                  : "Simpan"}
            </button>
            <button
              type="button"
              onClick={requestClose}
              disabled={isSaving}
              className={cn(
                "cursor-pointer rounded-[7px] bg-(--color-lime)",
                "px-[16px] py-[9px] text-[13px] font-bold text-black",
                "disabled:cursor-not-allowed disabled:opacity-60",
                "sm:px-[24px] sm:py-[12px] sm:text-[15px]",
              )}
            >
              Batalkan
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
