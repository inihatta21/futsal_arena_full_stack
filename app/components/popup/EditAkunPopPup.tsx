"use client";

import { cn } from "@/app/helper/util";
import { usePopupTransition } from "./usePopupTransition";

function EditAkunPopPup({
  submitEvent,
  changeEvent,
  values,
  onClose,
  isSaving,
}: {
  submitEvent: React.FormEventHandler<HTMLFormElement>;
  changeEvent: React.ChangeEventHandler<HTMLInputElement>;
  values: {
    first_name: string;
    last_name: string;
  };
  onClose: () => void;
  isSaving: boolean;
}) {
  const { isClosing, requestClose } = usePopupTransition(onClose, isSaving);
  const fields = [
    {
      name: "first_name",
      label: "Nama Depan",
      placeholder: "Masukkan nama depan",
      helpText: "Perbarui nama depan anda.",
      type: "text",
    },
    {
      name: "last_name",
      label: "Nama Belakang",
      placeholder: "Masukkan nama belakang",
      helpText: "Perbarui nama belakang anda.",
      type: "text",
    },
  ] as const;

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
        aria-label="Edit data akun"
        className={cn(
          "max-h-[calc(100dvh-2rem)] w-full max-w-[340px] overflow-y-auto sm:max-w-[520px]",
          "rounded-[20px] bg-white",
          "px-[20px] py-[24px] sm:px-[36px] sm:py-[36px]",
        )}
        data-popup-panel
        onClick={(event) => event.stopPropagation()}
      >
        <form className={cn("flex flex-col gap-[10px]")} onSubmit={submitEvent}>
          {fields.map((field) => (
            <div key={field.name} className={cn("flex flex-col gap-[4px]")}>
              <label
                htmlFor={`edit-account-${field.name}`}
                className={cn("text-[12px] font-bold text-black sm:text-[14px]")}
              >
                {field.label}
              </label>
              <input
                id={`edit-account-${field.name}`}
                name={field.name}
                type={field.type}
                placeholder={field.placeholder}
                value={values[field.name]}
                onChange={changeEvent}
                className={cn(
                  "h-[36px] w-full rounded-[6px] sm:h-[42px]",
                  "border border-(--color-lime) bg-white",
                  "px-[12px] text-[12px] text-black sm:px-[18px] sm:text-[13px]",
                  "placeholder:text-(--color-gray)",
                  "focus:outline-2 focus:outline-offset-1 focus:outline-(--color-lime)",
                )}
              />
              <p className={cn("text-[10px] text-(--color-gray) sm:text-[10px]")}>
                {field.helpText}
              </p>
            </div>
          ))}

          <div className={cn("mt-[2px] flex gap-[10px] sm:mt-[8px]")}>
            <button
              type="submit"
              disabled={isSaving}
              className={cn(
                "rounded-[7px] bg-(--color-lime)",
                "px-[16px] py-[9px] sm:px-[24px] sm:py-[12px]",
                "text-[13px] font-bold text-black sm:text-[15px]",
                "cursor-pointer disabled:cursor-not-allowed disabled:opacity-60",
              )}
            >
              {isSaving ? "Menyimpan..." : "Simpan"}
            </button>
            <button
              type="button"
              onClick={requestClose}
              disabled={isSaving}
              className={cn(
                "rounded-[7px] bg-(--color-lime)",
                "px-[16px] py-[9px] sm:px-[24px] sm:py-[12px]",
                "text-[13px] font-bold text-black sm:text-[15px]",
                "cursor-pointer disabled:cursor-not-allowed disabled:opacity-60",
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

export default EditAkunPopPup