"use client";

import { cn } from "@/app/helper/util";
import { usePopupTransition } from "./usePopupTransition";

type BookingEditValues = {
  tanggal: string;
  jam: string;
  waktu: string;
  lapangan: string;
};

type BookingEditOption = {
  id: number;
  label: string;
  disabled?: boolean;
};

export default function EditBookingPopPup({
  values,
  jamOptions,
  lapanganOptions,
  isSaving,
  onChange,
  onClose,
  onSubmit,
}: {
  values: BookingEditValues;
  jamOptions: BookingEditOption[];
  lapanganOptions: BookingEditOption[];
  isSaving: boolean;
  onChange: (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => void;
  onClose: () => void;
  onSubmit: React.FormEventHandler<HTMLFormElement>;
}) {
  const { isClosing, requestClose } = usePopupTransition(onClose, isSaving);
  const fieldClassName = cn(
    "h-[36px] w-full rounded-[6px]",
    "border border-(--color-lime) bg-white",
    "px-[12px] text-[12px] text-black sm:h-[42px] sm:px-[18px] sm:text-[13px]",
    "focus:outline-2 focus:outline-offset-1 focus:outline-(--color-lime)",
  );
  const labelClassName = cn("text-[12px] font-bold text-black sm:text-[14px]");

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
        aria-label="Edit data booking"
        className={cn(
          "max-h-[calc(100dvh-2rem)] w-full max-w-[340px] overflow-y-auto sm:max-w-[520px]",
          "rounded-[20px] bg-white",
          "px-[20px] py-[24px] sm:px-[36px] sm:py-[36px]",
        )}
        data-popup-panel
        onClick={(event) => event.stopPropagation()}
      >
        <form className={cn("flex flex-col gap-[12px]")} onSubmit={onSubmit}>
          <div className={cn("flex flex-col gap-[4px]")}>
            <label htmlFor="edit-booking-tanggal" className={labelClassName}>
              Tanggal
            </label>
            <input
              id="edit-booking-tanggal"
              name="tanggal"
              type="date"
              value={values.tanggal}
              onChange={onChange}
              required
              className={fieldClassName}
            />
            <p className={cn("text-[10px] text-(--color-gray)")}>
              Kapan kamu akan bermain?
            </p>
          </div>

          <div className={cn("flex flex-col gap-[4px]")}>
            <label htmlFor="edit-booking-lapangan" className={labelClassName}>
              Lapangan
            </label>
            <select
              id="edit-booking-lapangan"
              name="lapangan"
              value={values.lapangan}
              onChange={onChange}
              required
              className={fieldClassName}
            >
              <option value="" disabled>
                Pilih lapangan
              </option>
              {lapanganOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className={cn("text-[10px] text-(--color-gray)")}>
              Kamu mau di lapangan berapa?
            </p>
          </div>

          <div className={cn("flex flex-col gap-[4px]")}>
            <label htmlFor="edit-booking-jam" className={labelClassName}>
              Waktu Main
            </label>
            <select
              id="edit-booking-jam"
              name="jam"
              value={values.jam}
              onChange={onChange}
              disabled={
                !values.lapangan ||
                !jamOptions.some((option) => !option.disabled)
              }
              required
              className={fieldClassName}
            >
              <option value="" disabled>
                {!values.lapangan
                  ? "Pilih lapangan terlebih dahulu"
                  : !jamOptions.some((option) => !option.disabled)
                    ? "Tidak ada jadwal aktif"
                    : "Pilih waktu"}
              </option>
              {jamOptions.map((option) => (
                <option
                  key={option.id}
                  value={option.id}
                  disabled={option.disabled}
                >
                  {option.label}
                </option>
              ))}
            </select>
            <p className={cn("text-[10px] text-(--color-gray)")}>
              Pilih waktu main yang tersedia di lapangan ini.
            </p>
          </div>

          <div className={cn("flex flex-col gap-[4px]")}>
            <label htmlFor="edit-booking-waktu" className={labelClassName}>
              Durasi (jam)
            </label>
            <select
              id="edit-booking-waktu"
              name="waktu"
              value={values.waktu}
              onChange={onChange}
              disabled
              required
              className={cn(
                fieldClassName,
                "disabled:cursor-not-allowed disabled:border-gray-300",
                "disabled:bg-gray-100 disabled:text-gray-500 disabled:opacity-60",
              )}
            >
              <option value="" disabled>
                Pilih durasi
              </option>
              {Array.from({ length: 9 }, (_, index) => index + 1).map(
                (duration) => (
                  <option key={duration} value={duration}>
                    {duration}
                  </option>
                ),
              )}
            </select>
            <p className={cn("text-[10px] text-(--color-gray)")}>
              Berapa lama kamu akan bermain?
            </p>
          </div>

          <p className={cn("text-[10px] text-black")}>
            Pastikan informasi di atas sudah sesuai dengan jadwal bermain yang
            kamu inginkan. Periksa terlebih dahulu sebelum menyimpan.
          </p>
          <p className={cn("text-[10px] text-black")}>
            Durasi main tidak bisa diubah karena booking sudah dibayarkan.
          </p>

          <div className={cn("mt-[2px] flex gap-[10px] sm:mt-[8px]")}>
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
              {isSaving ? "Menyimpan..." : "Simpan"}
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
