"use client";

import { useEffect, useState } from "react";
import { getBookingWithTanggal } from "../actions/get-booking";
import { Heading } from "../components/headings/Heading";
import { Text } from "../components/headings/Text";
import { CardTableBooking } from "../components/cards/CardTableBooking";
import { cn, convertToRupiah } from "../helper/util";
import { LoadingIndicator } from "../components/feedback/LoadingIndicator";
import { alertError } from "../components/alert/alert";

type Relation<T> = T | T[] | null;

type DashboardBooking = {
  users: Relation<{ first_name: string; last_name: string }>;
  lapangan_data: Relation<{ nama_lapangan: string }>;
  jam_data: Relation<{ waktu: string }>;
  pembayaran: Relation<{ total_bayar: number }>;
  waktu: number;
};

function firstRelation<T>(relation: Relation<T> | undefined) {
  return Array.isArray(relation) ? relation[0] : relation ?? undefined;
}

function Dashboard() {
  // date
  const [now, setNow] = useState<Date | null>(null);

  // state data
  const [booking, setBooking] = useState<DashboardBooking[] | undefined>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => setNow(new Date()), 0);

    async function getDataBookingNow() {
      try {
      const currentDate = new Date();
      const year = currentDate.getFullYear();
      const month = String(currentDate.getMonth() + 1).padStart(2, "0");
      const day = String(currentDate.getDate()).padStart(2, "0");
      const request = await getBookingWithTanggal(`${year}-${month}-${day}`);

      if (!request.status) {
        await alertError(
          "Gagal memuat jadwal",
          request.error ?? "Terjadi kesalahan.",
        );
        if (!cancelled) setBooking([]);
        return;
      }

        if (!cancelled) setBooking(request.booking);
      } catch (error) {
        await alertError(
          "Gagal memuat jadwal",
          error instanceof Error ? error.message : "Terjadi kesalahan.",
        );
        if (!cancelled) setBooking([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void getDataBookingNow();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const dateNow = now?.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }) ?? "";
  const totalIncome =
    booking?.reduce((total, item) => {
      const payment = firstRelation(item.pembayaran);
      return total + Number(payment?.total_bayar ?? 0);
    }, 0) ?? 0;

  return (
    <div className={cn("flex flex-col gap-[25px]")}>
      {/* Title */}
      <div>
        <Heading text="Jadwal Permainan" style={["text-(--color-lime)"]} />
        <Text
          style={["text-white"]}
          text={`Jadwal permainan untuk hari ini (${dateNow})`}
        />
      </div>

      {isLoading ? (
        <LoadingIndicator label="Memuat ringkasan hari ini..." />
      ) : (
        <div className={cn("grid grid-cols-1 gap-[15px] sm:grid-cols-2")}>
          <article
            className={cn(
              "rounded-[15px] border border-white/30 p-[20px]",
              "flex flex-col gap-[8px]",
            )}
          >
            <Text text="Jumlah permainan hari ini" style={["text-white"]} />
            <Heading
              text={String(booking?.length ?? 0)}
              type="heading2"
              style={["text-(--color-lime)"]}
            />
          </article>
          <article
            className={cn(
              "rounded-[15px] border border-white/30 p-[20px]",
              "flex flex-col gap-[8px]",
            )}
          >
            <Text text="Total pendapatan hari ini" style={["text-white"]} />
            <Heading
              text={convertToRupiah(totalIncome)}
              type="heading2"
              style={["text-(--color-lime)"]}
            />
          </article>
        </div>
      )}

      {isLoading ? (
        <LoadingIndicator label="Memuat jadwal permainan..." />
      ) : booking?.length === 0 ? (
        <Heading
          text="Belum ada permainan untuk hari ini"
          style={["text-(--color-gray)"]}
        />
      ) : (
        <div>
          {booking?.map((data, index) => {
            const user = firstRelation(data.users);
            const court = firstRelation(data.lapangan_data);
            const slot = firstRelation(data.jam_data);

            return (
              <CardTableBooking
                key={index}
                user={`${user?.first_name ?? ""} ${user?.last_name ?? ""}`}
                lapangan={court?.nama_lapangan ?? "Lapangan tidak tersedia"}
                jam={`${slot?.waktu ?? "Jadwal tidak tersedia"} WITA`}
                waktu={`${data.waktu} Jam`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
