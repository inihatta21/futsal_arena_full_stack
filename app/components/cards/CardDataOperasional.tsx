import { cn } from "@/app/helper/util";
import Image from "next/image";
import EditIcon from "@/app/assets/edit.svg";
import { Heading } from "../headings/Heading";
import { Text } from "../headings/Text";
import type { OperationalStatus } from "@/app/actions/get-booking";

export function CardDataOperasional({
  waktu,
  lapangan,
  status,
  onEdit,
}: {
  waktu: string;
  lapangan: string;
  status: OperationalStatus;
  onEdit: () => void;
}) {
  const isEnabled = status === "enabled";

  return (
    <div
      className={cn(
        "flex w-full flex-wrap items-center justify-between gap-[14px]",
        "rounded-[15px] border border-white px-[20px] py-[16px] shadow-lg",
        "sm:px-[25px]",
      )}
    >
      <div className={cn("flex min-w-0 flex-col gap-[6px]")}>
        <Heading
          text={waktu}
          type="heading3"
          style={["text-(--color-lime)"]}
        />
        <Text text={`Lapangan: ${lapangan}`} style={["text-white"]} />
      </div>
      <div className={cn("flex items-center gap-[14px]")}>
        <span
          className={cn(
            "rounded-full px-[10px] py-[5px] text-[12px] font-bold capitalize",
            isEnabled
              ? "bg-green-700 text-white"
              : "bg-gray-600 text-white",
          )}
        >
          {status}
        </span>
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit operasional ${waktu} ${lapangan}`}
          className={cn("cursor-pointer")}
        >
          <Image src={EditIcon} alt="" width={24} height={24} />
        </button>
      </div>
    </div>
  );
}
