import { cn } from "@/app/helper/util";
import { Heading } from "../headings/Heading";
import { Text } from "../headings/Text";
import type { PembayaranRecord } from "@/app/actions/get-pembayaran";

function getUserName(payment: PembayaranRecord) {
  const relation = payment.user_data;
  const user = Array.isArray(relation) ? relation[0] : relation;
  return `${user?.first_name ?? "Pengguna"} ${user?.last_name ?? ""}`.trim();
}

function formatPaymentDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Tanggal tidak tersedia";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

export function CardDataPembayaran({
  payment,
}: {
  payment: PembayaranRecord;
}) {
  return (
    <article
      className={cn(
        "flex w-full flex-col gap-[14px]",
        "rounded-[15px] border border-white px-[20px] py-[18px] shadow-lg",
        "sm:px-[25px] sm:py-[20px]",
      )}
    >
      <div
        className={cn(
          "flex flex-col gap-[6px] sm:flex-row sm:items-start sm:justify-between",
        )}
      >
        <div className={cn("flex min-w-0 flex-col gap-[4px]")}>
          <Heading
            text={getUserName(payment)}
            type="heading3"
            style={["text-(--color-lime)", "capitalize"]}
          />
          <Text
            text={`ID pengguna: ${payment.user}`}
            style={["break-all", "text-white"]}
          />
        </div>
        <Heading
          text={`Rp ${new Intl.NumberFormat("id-ID").format(payment.total_bayar)}`}
          type="heading3"
          style={["text-white"]}
        />
      </div>

      <div
        className={cn(
          "grid grid-cols-1 gap-[10px] border-t border-white/40 pt-[12px]",
          "sm:grid-cols-3 sm:gap-[16px]",
        )}
      >
        <div className={cn("flex flex-col gap-[3px]")}>
          <span className={cn("text-[11px] text-(--color-gray)")}>
            Metode pembayaran
          </span>
          <Text text={payment.metode_pembayaran} style={["text-white"]} />
        </div>
        <div className={cn("flex flex-col gap-[3px]")}>
          <span className={cn("text-[11px] text-(--color-gray)")}>
            Tanggal pembayaran
          </span>
          <Text text={formatPaymentDate(payment.created_at)} style={["text-white"]} />
        </div>
        <div className={cn("flex min-w-0 flex-col gap-[3px]")}>
          <span className={cn("text-[11px] text-(--color-gray)")}>Order ID</span>
          <Text
            text={payment.order_id}
            style={["break-all", "text-white"]}
          />
        </div>
      </div>
    </article>
  );
}
