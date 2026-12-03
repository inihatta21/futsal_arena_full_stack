"use client";

import { cn } from "@/app/helper/util";
import { usePopupTransition } from "./usePopupTransition";

export type LapanganFormData = {
  nama_lapangan: string;
  harga: string;
};

export default function LapanganPopPup({
  mode,
  values,
  isSaving,
  onChange,
  onClose,
  onSubmit,
}: {
  mode: "create" | "edit";
  values: LapanganFormData;
  isSaving: boolean;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  onClose: () => void;
  onSubmit: React.FormEventHandler<HTMLFormElement>;
}) {
  const { isClosing, requestClose } = usePopupTransition(onClose, isSaving);
  const fieldClassName = cn(
    "h-[38px] w-full rounded-[8px]",
    "border border-(--color-lime) bg-white",
    "px-[12px] text-[12px] text-black",
    "focus:outline-2 focus:outline-offset-1 focus:outline-(--color-lime)",
    "sm:h-[44px] sm:px-[16px] sm:text-[14px]",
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
        aria-label={mode === "create" ? "Tambah lapangan" : "Edit lapangan"}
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
            {mode === "create" ? "Tambah Lapangan" : "Edit Lapangan"}
          </h2>

          <div className={cn("flex flex-col gap-[5px]")}>
            <label htmlFor="court-name" className={labelClassName}>
              Nama Lapangan
            </label>
            <input
              id="court-name"
              name="nama_lapangan"
              value={values.nama_lapangan}
              onChange={onChange}
              placeholder="Masukkan nama lapangan"
              required
              maxLength={100}
              className={fieldClassName}
            />
          </div>

          <div className={cn("flex flex-col gap-[5px]")}>
            <label htmlFor="court-price" className={labelClassName}>
              Harga per jam
            </label>
            <input
              id="court-price"
              name="harga"
              type="text"
              inputMode="numeric"
              value={
                values.harga
                  ? `Rp ${new Intl.NumberFormat("id-ID").format(Number(values.harga))}`
                  : ""
              }
              onChange={onChange}
              placeholder="Rp 100.000"
              required
              className={fieldClassName}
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
