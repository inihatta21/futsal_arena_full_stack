import { cn } from "@/app/helper/util";
import { Heading } from "../headings/Heading";
import { Text } from "../headings/Text";
import EditIcon from "@/app/assets/edit.svg";
import DeleteIcon from "@/app/assets/trash-2.svg";
import Image from "next/image";

type CardDataBookingType = {
  user: string;
  lapangan: string;
  tanggal: string;
  jam: string;
  waktu: string;
  device?: "mobile" | "other" | "responsive";
  nomer: number;
  onEdit?: () => void;
  onDelete?: () => void;
  isDeleting?: boolean;
};

export function CardDataBooking({
  user,
  lapangan,
  tanggal,
  jam,
  waktu,
  device = "responsive",
  nomer,
  onEdit,
  onDelete,
  isDeleting = false,
}: CardDataBookingType) {
  return (
    <>
      {device !== "other" && (
        <div
          aria-busy={isDeleting}
          className={cn(
            "relative w-full max-w-[343px] overflow-hidden rounded-[15px]",
            "border border-(--color-white) shadow-lg",
            device === "responsive" && "md:hidden",
          )}
        >
          <div
            className={cn(
              "border-b-1 border-(--color-lime)",
              "flex justify-between items-center",
              "px-[25px] py-[19px]",
            )}
          >
            <Heading
              type="heading3"
              text={user}
              style={["text-(--color-lime)", "capitalize"]}
            />
            <Text
              text={lapangan}
              style={[
                "px-[22px] py-[5px]",
                "rounded-[5px]",
                "bg-(--color-lime)",
                "text-black",
              ]}
            />
          </div>
          <div className={cn("flex")}>
            <div
              className={cn(
                "border-e-1 border-(--color-lime)",
                "p-[25px]",
                "flex flex-col gap-[15px]",
              )}
            >
              <Text
                text="tanggal"
                style={["capitalize", "font-bold", "text-white"]}
              />
              <Text
                text="jam"
                style={["capitalize", "font-bold", "text-white"]}
              />
              <Text
                text="waktu"
                style={["capitalize", "font-bold", "text-white"]}
              />
              <div className={cn("flex items-center gap-[12px]")}>
                <button
                  type="button"
                  onClick={onEdit}
                  disabled={isDeleting}
                  aria-label={`Edit booking ${nomer}`}
                  className={cn(
                    "cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
                  )}
                >
                  <Image src={EditIcon} alt="" width={24} height={24} />
                </button>
                <button
                  type="button"
                  onClick={onDelete}
                  disabled={isDeleting}
                  aria-label={`Hapus booking ${nomer}`}
                  className={cn(
                    "cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
                  )}
                >
                  <Image src={DeleteIcon} alt="" width={24} height={24} />
                </button>
              </div>
            </div>
            <div className={cn("p-[25px]", "flex flex-col gap-[15px]")}>
              <Text text={tanggal} style={["text-white"]} />
              <Text text={jam} style={["text-white"]} />
              <Text text={waktu} style={["text-white"]} />
            </div>
          </div>
          {isDeleting && (
            <div
              role="status"
              aria-live="polite"
              className={cn(
                "absolute inset-0 z-10 flex items-center justify-center gap-[10px]",
                "rounded-[15px] bg-black/75 text-white backdrop-blur-[2px]",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "inline-block h-[20px] w-[20px] animate-spin rounded-full",
                  "border-2 border-white/30 border-t-(--color-lime)",
                )}
              />
              <span className={cn("text-[13px] font-semibold")}>
                Menghapus booking...
              </span>
            </div>
          )}
        </div>
      )}
      {device !== "mobile" && (
        <div
          aria-busy={isDeleting}
          className={cn(
            "relative w-full max-w-[1231px] overflow-hidden rounded-[15px]",
            "border border-(--color-white)",
            "shadow-lg",
            "flex flex-wrap items-center gap-x-[25px] gap-y-[12px] justify-between",
            "px-[25px] py-[24px]",
            device === "responsive" && "hidden md:flex",
          )}
        >
          <Text text={`${nomer}`} style={["text-white"]} />
          <Heading
            type="heading3"
            text={user}
            style={["text-(--color-lime)", "capitalize"]}
          />
          <Text text={tanggal} style={["text-white"]} />
          <Text text={jam} style={["text-white"]} />
          <Text text={waktu} style={["text-white"]} />
          <Text
            text={lapangan}
            style={[
              "px-[22px] py-[5px]",
              "rounded-[5px]",
              "bg-(--color-lime)",
              "text-black",
            ]}
          />
          <div className={cn("flex items-center gap-[12px]")}>
            <button
              type="button"
              onClick={onEdit}
              disabled={isDeleting}
              aria-label={`Edit booking ${nomer}`}
              className={cn(
                "cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
              )}
            >
              <Image src={EditIcon} width={24} height={24} alt="" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              disabled={isDeleting}
              aria-label={`Hapus booking ${nomer}`}
              className={cn(
                "cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
              )}
            >
              <Image src={DeleteIcon} width={24} height={24} alt="" />
            </button>
          </div>
          {isDeleting && (
            <div
              role="status"
              aria-live="polite"
              className={cn(
                "absolute inset-0 z-10 flex items-center justify-center gap-[10px]",
                "rounded-[15px] bg-black/75 text-white backdrop-blur-[2px]",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "inline-block h-[20px] w-[20px] animate-spin rounded-full",
                  "border-2 border-white/30 border-t-(--color-lime)",
                )}
              />
              <span className={cn("text-[13px] font-semibold")}>
                Menghapus booking...
              </span>
            </div>
          )}
        </div>
      )}
    </>
  );
}
