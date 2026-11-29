import { cn } from "@/app/helper/util";
import { Heading } from "../headings/Heading";
import { Text } from "../headings/Text";
import EditIcon from "@/app/assets/edit.svg";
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
}: CardDataBookingType) {
  return (
    <>
      {device !== "other" && (
        <div
          className={cn(
            "w-full max-w-[343px] rounded-[15px] border border-(--color-white) shadow-lg",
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
              <button
                type="button"
                onClick={onEdit}
                aria-label={`Edit booking ${nomer}`}
                className={cn("cursor-pointer")}
              >
                <Image src={EditIcon} alt="" width={24} height={24} />
              </button>
            </div>
            <div className={cn("p-[25px]", "flex flex-col gap-[15px]")}>
              <Text text={tanggal} style={["text-white"]} />
              <Text text={jam} style={["text-white"]} />
              <Text text={waktu} style={["text-white"]} />
            </div>
          </div>
        </div>
      )}
      {device !== "mobile" && (
        <div
          className={cn(
            "rounded-[15px]",
            "border border-(--color-white)",
            "shadow-lg",
            "w-full max-w-[1231px]",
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
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit booking ${nomer}`}
            className={cn("cursor-pointer")}
          >
            <Image src={EditIcon} width={24} height={24} alt="" />
          </button>
        </div>
      )}
    </>
  );
}
