"use client"

import { Button } from "@/app/components/buttons/Button";
import { Text } from "@/app/components/headings/Text";
import { cn, convertToRupiah } from "@/app/helper/util";
import { DataBookingType } from "@/app/types/data-type";

export function DetailCheckout({ data, click }: { data: DataBookingType, click: () => void }) {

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
        <Text style={["text-white"]} text={data.tanggal} />
      </div>

      {/* jam */}
      <div className={cn("flex flex-col gap-[3px]")}>
        <Text text="Jam" style={["text-white", "font-bold"]} />
        <Text style={["text-white"]} text={data.jam} />
      </div>

      {/* waktu */}
      <div className={cn("flex flex-col gap-[3px]")}>
        <Text text="Waktu" style={["text-white", "font-bold"]} />
        <Text style={["text-white"]} text={String(data.waktu)} />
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

      <div>
        <Button event={click} name="Bayar" />
      </div>
    </div>
  );
}
