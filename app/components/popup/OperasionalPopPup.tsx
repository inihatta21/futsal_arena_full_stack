"use client";

import { cn } from "@/app/helper/util";
import type { OperationalStatus } from "@/app/actions/get-booking";
import { usePopupTransition } from "./usePopupTransition";

export type OperasionalFormData = {
  lapangan: string;
  startTime: string;
  endTime: string;
  status: OperationalStatus;
};

export default function OperasionalPopPup({
  mode,
  values,
  lapanganOptions,
  isSaving,
  onChange,
  onClose,
  onSubmit,
}: {
  mode: "create" | "edit";
  values: OperasionalFormData;
  lapanganOptions: { id: number; nama_lapangan: string }[];
  isSaving: boolean;
  onChange: React.ChangeEventHandler<HTMLInputElement | HTMLSelectElement>;
  onClose: () => void;
  onSubmit: React.FormEventHandler<HTMLFormElement>;
}) {
  const { isClosing, requestClose } = usePopupTransition(onClose, isSaving);
  const fieldClassName = cn(
    "h-[40px] w-full rounded-[8px]",
    "border border-(--color-lime) bg-white",
    "px-[12px] text-[13px] text-black",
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
        aria-label={mode === "create" ? "Tambah operasional" : "Edit operasional"}
        className={cn(
          "max-h-[calc(100dvh-2rem)] w-full max-w-[360px] overflow-y-auto sm:max-w-[520px]",
          "rounded-[20px] bg-white",
          "px-[20px] py-[24px] sm:px-[36px] sm:py-[36px]",
        )}
        data-popup-panel
        onClick={(event) => event.stopPropagation()}
      >
        <form className={cn("flex flex-col gap-[14px]")} onSubmit={onSubmit}>
          <h2 className={cn("text-[16px] font-bold text-black sm:text-[20px]")}>
            {mode === "create" ? "Tambah Operasional" : "Edit Operasional"}
          </h2>

          <div className={cn("flex flex-col gap-[5px]")}>
            <label htmlFor="operasional-lapangan" className={labelClassName}>
              Lapangan
            </label>
            <select
              id="operasional-lapangan"
              name="lapangan"
              value={values.lapangan}
              onChange={onChange}
              required={mode === "create"}
              className={fieldClassName}
            >
              <option value="" disabled>
                Pilih lapangan
              </option>
              {lapanganOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.nama_lapangan}
                </option>
              ))}
            </select>
          </div>

          <div className={cn("grid grid-cols-1 gap-[12px] sm:grid-cols-2")}>
            <div className={cn("flex flex-col gap-[5px]")}>
              <label htmlFor="operasional-start" className={labelClassName}>
                Jam mulai
              </label>
              <input
                id="operasional-start"
                name="startTime"
                type="time"
                value={values.startTime}
                onChange={onChange}
                required={mode === "create"}
                className={fieldClassName}
              />
            </div>
            <div className={cn("flex flex-col gap-[5px]")}>
              <label htmlFor="operasional-end" className={labelClassName}>
                Jam berakhir
              </label>
              <input
                id="operasional-end"
                name="endTime"
                type="time"
                value={values.endTime}
                onChange={onChange}
                required={mode === "create"}
                className={fieldClassName}
              />
            </div>
          </div>

          <div className={cn("flex flex-col gap-[5px]")}>
            <label htmlFor="operasional-status" className={labelClassName}>
              Status
            </label>
            <select
              id="operasional-status"
              name="status"
              value={values.status}
              onChange={onChange}
              required={mode === "create"}
              className={fieldClassName}
            >
              <option value="enabled">Enabled</option>
              <option value="disabled">Disabled</option>
            </select>
          </div>

          <div className={cn("mt-[4px] flex flex-wrap gap-[10px]")}>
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
