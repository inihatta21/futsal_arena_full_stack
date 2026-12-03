"use client";

import { getOwnerPembayaran } from "@/app/actions/get-owner-pembayaran";
import type { PembayaranRecord } from "@/app/actions/get-pembayaran";
import { Button } from "@/app/components/buttons/Button";
import { LoadingIndicator } from "@/app/components/feedback/LoadingIndicator";
import { Heading } from "@/app/components/headings/Heading";
import { Text } from "@/app/components/headings/Text";
import { UserAuth } from "@/app/context/AuthContext";
import { cn } from "@/app/helper/util";
import { supabase } from "@/app/supabase/supabase-client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type ReportPeriod = "day" | "month" | "year";

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function periodValueFor(period: ReportPeriod, date = new Date()) {
  if (period === "year") return String(date.getFullYear());
  if (period === "month") return localDateKey(date).slice(0, 7);
  return localDateKey(date);
}

function matchesPeriod(payment: PembayaranRecord, period: ReportPeriod, value: string) {
  const date = new Date(payment.created_at);
  if (Number.isNaN(date.getTime())) return false;
  const paymentValue = periodValueFor(period, date);
  return paymentValue === value;
}

function formatCurrency(value: number) {
  return `Rp ${new Intl.NumberFormat("id-ID").format(value)}`;
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Tanggal tidak tersedia";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

function formatSelectedDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (
    !value ||
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return "";
  }

  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function xmlEscape(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function excelCell(value: string | number) {
  const type = typeof value === "number" ? "Number" : "String";
  const content = typeof value === "number" ? String(value) : xmlEscape(value);
  return `<Cell><Data ss:Type="${type}">${content}</Data></Cell>`;
}

function getPaymentUser(payment: PembayaranRecord) {
  const relation = payment.user_data;
  const user = Array.isArray(relation) ? relation[0] : relation;
  return `${user?.first_name ?? "Pengguna"} ${user?.last_name ?? ""}`.trim();
}

function downloadExcelReport(
  payments: PembayaranRecord[],
  total: number,
  periodLabel: string,
) {
  const rows = [
    ["Laporan Penghasilan Futsal Arena"],
    ["Periode", periodLabel],
    ["Jumlah Transaksi", payments.length],
    ["Total Penghasilan (Rp)", total],
    [],
    ["ID Pembayaran", "Tanggal", "Nama Pengguna", "Metode", "Order ID", "Penghasilan (Rp)"],
    ...payments.map((payment) => [
      payment.id,
      formatDate(payment.created_at),
      getPaymentUser(payment),
      payment.metode_pembayaran,
      payment.order_id,
      payment.total_bayar,
    ]),
  ];
  const worksheetRows = rows
    .map(
      (row) =>
        `<Row>${row.map((cell) => excelCell(cell ?? "")).join("")}</Row>`,
    )
    .join("");
  const workbook = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Worksheet ss:Name="Laporan Penghasilan"><Table>${worksheetRows}</Table></Worksheet>
</Workbook>`;
  const blob = new Blob([workbook], {
    type: "application/vnd.ms-excel;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `laporan-penghasilan-${periodLabel.replaceAll("/", "-")}.xls`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function OwnerDashboardPage() {
  const auth = UserAuth();
  const router = useRouter();
  const [period, setPeriod] = useState<ReportPeriod>("day");
  const [periodValue, setPeriodValue] = useState("");
  const [payments, setPayments] = useState<PembayaranRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const requestVersion = useRef(0);

  const loadPayments = useCallback(async () => {
    const version = ++requestVersion.current;
    try {
      const records = await getOwnerPembayaran();
      if (version === requestVersion.current) {
        setPayments(records);
        setLoadError(null);
      }
    } catch (error) {
      if (version === requestVersion.current) {
        setLoadError(
          error instanceof Error ? error.message : "Gagal memuat laporan.",
        );
      }
    } finally {
      if (version === requestVersion.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (auth?.isLoading) return;
    if (!auth?.user || auth.user.app_metadata?.role !== "owner") {
      router.replace("/owner/login");
      return;
    }

    let active = true;
    const client = supabase();
    const channel = client
      .channel("owner-income-report")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "pembayaran" },
        () => {
          if (active) void loadPayments();
        },
      )
      .subscribe();

    const initialLoad = window.setTimeout(() => {
      if (active) {
        setPeriodValue(periodValueFor("day"));
        void loadPayments();
      }
    }, 0);

    return () => {
      active = false;
      requestVersion.current += 1;
      window.clearTimeout(initialLoad);
      void client.removeChannel(channel);
    };
  }, [auth?.isLoading, auth?.user, loadPayments, router]);

  const filteredPayments = useMemo(
    () =>
      periodValue
        ? payments.filter((payment) =>
            matchesPeriod(payment, period, periodValue),
          )
        : [],
    [payments, period, periodValue],
  );
  const totalIncome = filteredPayments.reduce(
    (total, payment) => total + Number(payment.total_bayar || 0),
    0,
  );
  const periodLabel =
    period === "day"
      ? periodValue
        ? new Intl.DateTimeFormat("id-ID", {
            dateStyle: "long",
          }).format(new Date(`${periodValue}T00:00:00`))
        : ""
      : period === "month"
        ? periodValue
          ? new Intl.DateTimeFormat("id-ID", {
              month: "long",
              year: "numeric",
            }).format(new Date(`${periodValue}-01T00:00:00`))
          : ""
        : periodValue;

  function changePeriod(nextPeriod: ReportPeriod) {
    setPeriod(nextPeriod);
    setPeriodValue(periodValueFor(nextPeriod));
  }

  if (
    auth?.isLoading ||
    auth?.user?.app_metadata?.role !== "owner" ||
    !periodValue
  ) {
    return <LoadingIndicator label="Memeriksa akses owner..." />;
  }

  return (
    <div className={cn("flex flex-col gap-[25px] pb-[40px]")}>
      <div>
        <Heading
          text="Laporan Penghasilan"
          style={["text-(--color-lime)"]}
        />
        <Text
          text="Ringkasan pendapatan berdasarkan waktu pembayaran."
          style={["text-white"]}
        />
      </div>

      <section
        aria-label="Filter laporan"
        className={cn(
          "grid w-full max-w-[900px] grid-cols-1 gap-[15px]",
          "rounded-[15px] border border-white/30 bg-(--color-black-sec)",
          "p-[18px] sm:grid-cols-[minmax(180px,1fr)_minmax(180px,1fr)_auto]",
          "sm:items-end sm:p-[24px]",
        )}
      >
        <label className={cn("flex flex-col gap-[6px]")}>
          <span className={cn("font-bold text-white")}>Jenis periode</span>
          <select
            value={period}
            onChange={(event) => changePeriod(event.target.value as ReportPeriod)}
            className={cn(
              "w-full rounded-[10px] border-2 border-(--color-lime)",
              "bg-white px-[14px] py-[10px] text-black",
            )}
          >
            <option value="day">Harian</option>
            <option value="month">Bulanan</option>
            <option value="year">Tahunan</option>
          </select>
        </label>

        <label className={cn("flex flex-col gap-[6px]")}>
          <span className={cn("font-bold text-white")}>
            {period === "day"
              ? "Pilih tanggal"
              : period === "month"
                ? "Pilih bulan"
                : "Masukkan tahun"}
          </span>
          <div className={cn("relative w-full")}>
            <input
              type={period === "day" ? "date" : period === "month" ? "month" : "number"}
              min={period === "year" ? "2000" : undefined}
              max={period === "year" ? "9999" : undefined}
              value={periodValue}
              onChange={(event) => setPeriodValue(event.target.value)}
              aria-label="Periode laporan penghasilan"
              className={cn(
                "w-full rounded-[10px] border-2 border-(--color-lime)",
                "bg-white px-[14px] py-[10px] text-black",
                period === "day" && "text-transparent caret-transparent",
              )}
            />
            {period === "day" && periodValue && (
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-y-0 left-0",
                  "flex items-center px-[14px] text-[14px] text-black",
                )}
              >
                {formatSelectedDate(periodValue)}
              </span>
            )}
          </div>
        </label>

        <Button
          type="button"
          name="Download Excel"
          disabled={isLoading || Boolean(loadError) || !periodValue}
          className="text-black"
          event={() =>
            downloadExcelReport(filteredPayments, totalIncome, periodValue)
          }
        />
      </section>

      {loadError && (
        <Text
          text={`Gagal memuat laporan: ${loadError}`}
          style={["text-red-500"]}
        />
      )}

      {isLoading ? (
        <LoadingIndicator label="Memuat laporan penghasilan..." />
      ) : (
        <>
          <div
            className={cn(
              "grid grid-cols-1 gap-[15px] sm:grid-cols-2",
            )}
          >
            <article
              className={cn(
                "rounded-[15px] border border-white/30 p-[20px]",
                "flex flex-col gap-[10px]",
              )}
            >
              <Text text="Total penghasilan" style={["text-white"]} />
              <Heading text={formatCurrency(totalIncome)} type="heading2" style={["text-(--color-lime)"]} />
              <Text text={periodLabel} style={["text-(--color-gray)"]} />
            </article>
            <article
              className={cn(
                "rounded-[15px] border border-white/30 p-[20px]",
                "flex flex-col gap-[10px]",
              )}
            >
              <Text text="Jumlah transaksi" style={["text-white"]} />
              <Heading
                text={String(filteredPayments.length)}
                type="heading2"
                style={["text-(--color-lime)"]}
              />
              <Text text="Pembayaran pada periode terpilih" style={["text-(--color-gray)"]} />
            </article>
          </div>

          <div className={cn("flex flex-col gap-[12px]")}>
            <Heading
              text={`Rincian pembayaran${periodLabel ? ` — ${periodLabel}` : ""}`}
              type="heading2"
              style={["text-(--color-lime)"]}
            />
            {filteredPayments.length === 0 ? (
              <Text
                text="Belum ada pembayaran pada periode ini."
                style={["text-(--color-gray)"]}
              />
            ) : (
              <div className={cn("w-full overflow-x-auto rounded-[12px]")}>
                <table className={cn("w-full min-w-[700px] border-collapse text-left")}>
                  <thead>
                    <tr className={cn("bg-(--color-lime) text-black")}>
                      {["Tanggal", "Pengguna", "Metode", "Order ID", "Penghasilan"].map(
                        (heading) => (
                          <th key={heading} className={cn("px-[14px] py-[12px]")}>
                            {heading}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments.map((payment) => (
                      <tr
                        key={payment.id}
                        className={cn("border-b border-white/20 text-white")}
                      >
                        <td className={cn("px-[14px] py-[12px]")}>
                          {formatDate(payment.created_at)}
                        </td>
                        <td className={cn("px-[14px] py-[12px]")}>
                          {getPaymentUser(payment)}
                        </td>
                        <td className={cn("px-[14px] py-[12px]")}>
                          {payment.metode_pembayaran}
                        </td>
                        <td className={cn("max-w-[200px] break-all px-[14px] py-[12px]")}>
                          {payment.order_id}
                        </td>
                        <td className={cn("whitespace-nowrap px-[14px] py-[12px]")}>
                          {formatCurrency(Number(payment.total_bayar || 0))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className={cn("border-t border-white text-white")}>
                      <th
                        colSpan={4}
                        className={cn("px-[14px] py-[12px] text-right")}
                      >
                        Total
                      </th>
                      <th className={cn("whitespace-nowrap px-[14px] py-[12px]")}>
                        {formatCurrency(totalIncome)}
                      </th>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
