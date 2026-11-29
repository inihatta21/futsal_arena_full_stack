"use client";

import { getPembayaran, type PembayaranRecord } from "@/app/actions/get-pembayaran";
import { alertError } from "@/app/components/alert/alert";
import { CardDataPembayaran } from "@/app/components/cards/CardDataPembayaran";
import { LoadingIndicator } from "@/app/components/feedback/LoadingIndicator";
import { Heading } from "@/app/components/headings/Heading";
import { Text } from "@/app/components/headings/Text";
import { supabase } from "@/app/supabase/supabase-client";
import { cn } from "@/app/helper/util";
import { useCallback, useEffect, useRef, useState } from "react";

function getLocalDateKey(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getPaymentUser(payment: PembayaranRecord) {
  const relation = payment.user_data;
  const user = Array.isArray(relation) ? relation[0] : relation;
  return `${user?.first_name ?? "Pengguna"} ${user?.last_name ?? ""}`.trim();
}

function PembayaranDashboard() {
  const [payments, setPayments] = useState<PembayaranRecord[]>([]);
  const [userFilter, setUserFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [realtimeError, setRealtimeError] = useState<string | null>(null);
  const requestVersion = useRef(0);

  const loadPayments = useCallback(async (initial = false) => {
    const version = ++requestVersion.current;
    if (initial) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      const data = await getPembayaran();
      if (version === requestVersion.current) {
        setPayments(data);
        setLoadError(null);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Terjadi kesalahan.";
      if (version === requestVersion.current) {
        setLoadError(message);
        await alertError("Gagal memuat data pembayaran", message);
      }
    } finally {
      if (version === requestVersion.current) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      if (active) void loadPayments();
    };
    const client = supabase();
    const channel = client
      .channel("dashboard-pembayaran-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "pembayaran" },
        refresh,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "users" },
        refresh,
      )
      .subscribe((status, error) => {
        if (!active) return;

        if (status === "SUBSCRIBED") {
          setRealtimeError(null);
        } else if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT" ||
          status === "CLOSED"
        ) {
          setRealtimeError(
            error?.message ?? "Koneksi realtime Supabase tidak tersedia.",
          );
        }
      });

    const initialLoad = window.setTimeout(() => {
      void loadPayments(true);
    }, 0);

    return () => {
      active = false;
      requestVersion.current += 1;
      window.clearTimeout(initialLoad);
      void client.removeChannel(channel);
    };
  }, [loadPayments]);

  const normalizedUserFilter = userFilter.trim().toLocaleLowerCase("id");
  const filteredPayments = payments.filter((payment) => {
    const userMatches =
      !normalizedUserFilter ||
      getPaymentUser(payment)
        .toLocaleLowerCase("id")
        .includes(normalizedUserFilter) ||
      String(payment.user).includes(normalizedUserFilter);
    const dateMatches =
      !dateFilter || getLocalDateKey(payment.created_at) === dateFilter;
    return userMatches && dateMatches;
  });

  return (
    <div className={cn("flex flex-col gap-[25px]")}>
      <div>
        <Heading text="Data Pembayaran" style={["text-(--color-lime)"]} />
        <Text style={["text-white"]} text="Riwayat pembayaran pengguna." />
      </div>

      <div
        className={cn(
          "grid w-full max-w-[900px] grid-cols-1 gap-[15px]",
          "sm:grid-cols-2",
        )}
      >
        <label className={cn("flex flex-col gap-[6px]")}>
          <span className={cn("font-bold text-white")}>Cari user</span>
          <input
            type="search"
            value={userFilter}
            onChange={(event) => setUserFilter(event.target.value)}
            placeholder="Ketik nama atau ID user"
            aria-label="Filter pembayaran berdasarkan nama atau ID user"
            className={cn(
              "w-full rounded-[10px] border-2 border-(--color-lime)",
              "bg-white px-[14px] py-[10px] text-black",
            )}
          />
        </label>

        <label className={cn("flex flex-col gap-[6px]")}>
          <span className={cn("font-bold text-white")}>Tanggal pembayaran</span>
          <input
            type="date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
            aria-label="Filter berdasarkan tanggal pembayaran"
            className={cn(
              "w-full rounded-[10px] border-2 border-(--color-lime)",
              "bg-white px-[14px] py-[10px] text-black",
            )}
          />
        </label>
      </div>

      {(userFilter || dateFilter) && (
        <button
          type="button"
          onClick={() => {
            setUserFilter("");
            setDateFilter("");
          }}
          className={cn(
            "w-fit cursor-pointer rounded-[8px] border border-white",
            "px-[12px] py-[7px] text-[13px] text-white",
          )}
        >
          Hapus filter
        </button>
      )}

      {realtimeError && (
        <Text
          text={`Realtime tidak aktif: ${realtimeError}`}
          style={["text-amber-400"]}
        />
      )}

      {isLoading ? (
        <LoadingIndicator label="Memuat data pembayaran..." />
      ) : loadError ? (
        <Text text={loadError} style={["text-red-500"]} />
      ) : payments.length === 0 ? (
        <Text text="Belum ada data pembayaran." style={["text-(--color-gray)"]} />
      ) : filteredPayments.length === 0 ? (
        <Text
          text="Tidak ada pembayaran yang sesuai dengan filter."
          style={["text-(--color-gray)"]}
        />
      ) : (
        <div className={cn("flex flex-col gap-[15px]")}>
          {isRefreshing && (
            <LoadingIndicator label="Memperbarui data pembayaran..." />
          )}
          {filteredPayments.map((payment) => (
            <CardDataPembayaran key={payment.id} payment={payment} />
          ))}
        </div>
      )}
    </div>
  );
}

export default PembayaranDashboard;
