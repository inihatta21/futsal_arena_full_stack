"use client"

import { Button } from "@/app/components/buttons/Button";
import { Text } from "@/app/components/headings/Text";
import { cn, convertToRupiah } from "@/app/helper/util";
import { DataBookingType } from "@/app/types/data-type";

function formatBookingDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  if (
    !Number.isFinite(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return value || "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatBookingTime(value: string) {
  if (!value) return "-";

  const formatTime = (time: string) => {
    const match = time.match(/^\s*(\d{1,2}):([0-5]\d)(?::[0-5]\d)?\s*$/);
    if (!match || Number(match[1]) > 23) return null;

    return `${match[1].padStart(2, "0")}.${match[2]}`;
  };

  const range = value.split(/\s*[-–—]\s*/);
  if (range.length === 2) {
    const start = formatTime(range[0]);
    const end = formatTime(range[1]);
    if (start && end) return `${start}–${end} WITA`;
  }

  const time = formatTime(value);
  return time ? `${time} WITA` : value;
}

export function DetailCheckout({
  data,
  click,
  cancel,
}: {
  data: DataBookingType;
  click: () => void;
  cancel: () => void;
}) {

  return (
    <div className={cn("flex flex-col gap-[15px]")}>
      {/* username */}
      <div className={cn("flex flex-col gap-[3px]")}>
        <Text text="Username" style={["text-white", "font-bold"]} />
        <Text
          style={["text-white"]}
          text={`${data.first_name} ${data.last_name}`}
        />
      </div>

      {/* tanggal */}
      <div className={cn("flex flex-col gap-[3px]")}>
        <Text text="Tanggal" style={["text-white", "font-bold"]} />
        <Text style={["text-white", "capitalize"]} text={formatBookingDate(data.tanggal)} />
      </div>

      {/* jam */}
      <div className={cn("flex flex-col gap-[3px]")}>
        <Text text="Jam" style={["text-white", "font-bold"]} />
        <Text style={["text-white"]} text={formatBookingTime(data.jam)} />
      </div>

      {/* waktu */}
      <div className={cn("flex flex-col gap-[3px]")}>
        <Text text="Durasi" style={["text-white", "font-bold"]} />
        <Text
          style={["text-white"]}
          text={`${data.waktu} jam`}
        />
      </div>

      {/* lapangan */}
      <div className={cn("flex flex-col gap-[3px]")}>
        <Text text="Lapangan" style={["text-white", "font-bold"]} />
        <Text style={["text-white"]} text={data.lapangan} />
      </div>

      {/* total bayar */}
      <div className={cn("flex flex-col gap-[3px]")}>
        <Text text="Total Bayar" style={["text-white", "font-bold"]} />
        <Text style={["text-white"]} text={`${convertToRupiah(data.total_bayar)}`} />
      </div>

      <div className={cn("flex flex-wrap gap-[10px]")}>
        <button
          type="button"
          onClick={cancel}
          className={cn(
            "rounded-[15px] border border-white px-[20px] py-[14px]",
            "font-calistoga font-bold text-white transition-colors",
            "hover:bg-white/10",
          )}
        >
          Batalkan
        </button>
        <Button event={click} name="Bayar" />
      </div>
    </div>
  );
}
