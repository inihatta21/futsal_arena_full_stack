import { cn } from "@/app/helper/util";
import { Heading } from "../headings/Heading";

type CardUserBookingType = {
  user: string;
  tanggal: string;
  jam: string;
  waktu: number;
  lapangan: string;
  total_bayar: string;
};

export function CardUserBooking({
  user,
  tanggal,
  jam,
  waktu,
  lapangan,
  total_bayar,
}: CardUserBookingType) {
  return (
    <div
      className={cn(
        "box-border h-fit w-full max-w-[420px] min-w-0 self-start",
        "rounded-[15px]",
        "shadow-lg",
        "overflow-hidden break-words",
        "border-1 border-(--color-white)",
      )}
    >
      <div
        className={cn(
          "border-b border-(--color-white)",
          "px-[20px] py-[14px] sm:px-[25px]",
        )}
      >
        <Heading
          text={user}
          type="heading3"
          style={["text-(--color-lime)", "capitalize"]}
        />
      </div>
      <div
        className={cn(
          "grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]",
          "gap-y-[15px] px-[16px] py-[16px] sm:px-[25px]",
        )}
      >
        {[
          ["Tanggal", tanggal],
          ["Jam", `${jam} WITA`],
          ["Waktu", `${waktu} jam`],
          ["Lapangan", lapangan],
          ["Total bayar", total_bayar],
        ].map(([label, value]) => (
          <div key={label} className={cn("contents")}>
            <p className={cn("min-w-0 break-words font-bold text-white")}>
              {label}
            </p>
            <p
              className={cn(
                "min-w-0 break-words border-l border-(--color-white)",
                "pl-[14px] font-bold text-white sm:pl-[25px]",
              )}
            >
              {value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
