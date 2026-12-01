import { cn } from "@/app/helper/util";
import Image from "next/image";
import EditIcon from "@/app/assets/edit.svg";
import { Heading } from "../headings/Heading";
import { Text } from "../headings/Text";
import type { OperationalStatus } from "@/app/actions/get-booking";

function formatOperationalTime(value: string) {
  const times = Array.from(
    value.matchAll(
      /(?:^|\D)([01]?\d|2[0-3])[:.]([0-5]\d)(?::[0-5]\d)?(?=\D|$)/g,
    ),
    (match) => `${match[1].padStart(2, "0")}.${match[2]}`,
  );

  if (times.length >= 2) return `${times[0]}–${times[1]} WITA`;
  if (times.length === 1) {
    const [hour, minute] = times[0].split(".").map(Number);
    const totalEndMinutes = hour * 60 + minute + 60;
    const endMinutes = totalEndMinutes % (24 * 60);
    const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}.${String(
      endMinutes % 60,
    ).padStart(2, "0")}`;
    const nextDay = totalEndMinutes >= 24 * 60 ? " (+1 hari)" : "";

    return `${times[0]}–${endTime} WITA${nextDay}`;
  }

  return value;
}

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
  const displayTime = formatOperationalTime(waktu);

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
          text={displayTime}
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
          aria-label={`Edit operasional ${displayTime} ${lapangan}`}
          className={cn("cursor-pointer")}
        >
          <Image src={EditIcon} alt="" width={24} height={24} />
        </button>
      </div>
    </div>
  );
}
