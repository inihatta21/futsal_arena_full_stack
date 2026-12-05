"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { cn } from "@/app/helper/util";
import { Heading } from "@/app/components/headings/Heading";
import { Text } from "@/app/components/headings/Text";
import { Button } from "@/app/components/buttons/Button";
import { LoadingIndicator } from "@/app/components/feedback/LoadingIndicator";
import { alertError, alertSuccess } from "@/app/components/alert/alert";

type BookingStatus = "PENDING" | "CONFIRMED" | "CANCELLED";

type TransactionStatusResponse = {
  order_id?: string;
  transaction_status?: string;
  payment_type?: string;
  booking_status?: BookingStatus;
  error?: string;
};

function BookingDetailContent() {
  const params = useParams<{ orderId: string }>();
  const router = useRouter();
  const orderId = decodeURIComponent(params.orderId ?? "");

  const [bookingStatus, setBookingStatus] = useState<BookingStatus>("PENDING");
  const [paymentType, setPaymentType] = useState<string>("");
  const [isChecking, setIsChecking] = useState<boolean>(true);
  const [pollError, setPollError] = useState<string | null>(null);

  const checkPaymentStatus = useCallback(
    async (manual = false) => {
      if (!orderId) return;
      if (manual) {
        setIsChecking(true);
        setPollError(null);
      }

      try {
        const res = await fetch(
          `/api/transaction?order_id=${encodeURIComponent(orderId)}`,
          { cache: "no-store" },
        );
        const data = (await res.json()) as TransactionStatusResponse;

        if (!res.ok) {
          const message =
            data.error ?? "Status pembayaran belum dapat diperiksa.";
          if (res.status === 403) {
            setPollError(message);
          }
          if (manual) {
            await alertError("Gagal memeriksa status", message);
          }
          return;
        }

        setPollError(null);

        if (data.payment_type) setPaymentType(data.payment_type);

        if (data.booking_status === "CONFIRMED") {
          setBookingStatus("CONFIRMED");
          window.localStorage.removeItem("booking");
          if (manual) {
            await alertSuccess(
              "Pembayaran Berhasil",
              "Pembayaran Anda telah dikonfirmasi dan jadwal booking berhasil dikunci.",
            );
          }
        } else if (data.booking_status === "CANCELLED") {
          setBookingStatus("CANCELLED");
          window.localStorage.removeItem("booking");
        } else {
          setBookingStatus("PENDING");
          if (manual) {
            await alertError(
              "Pembayaran Masih Menunggu",
              "Pembayaran belum diterima. Selesaikan pembayaran menggunakan kode bayar Anda lalu cek kembali.",
            );
          }
        }
      } catch (error) {
        if (manual) {
          await alertError(
            "Gagal memeriksa status",
            error instanceof Error ? error.message : "Terjadi kesalahan.",
          );
        }
      } finally {
        setIsChecking(false);
      }
    },
    [orderId],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void checkPaymentStatus(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [checkPaymentStatus]);

  useEffect(() => {
    if (bookingStatus !== "PENDING" || pollError) return;

    const interval = window.setInterval(() => {
      void checkPaymentStatus(false);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [bookingStatus, pollError, checkPaymentStatus]);

  return (
    <div
      className={cn(
        "mx-auto flex min-h-screen max-w-[680px] flex-col justify-center gap-[20px] px-[20px] py-[40px]",
      )}
    >
      <Heading
        text="Detail Pembayaran Booking"
        style={["text-(--color-lime)"]}
      />

      <div
        className={cn(
          "flex flex-col gap-[14px] rounded-[16px] border border-white/20 bg-black/40 p-[24px]",
        )}
      >
        <Text text={`Order ID: ${orderId}`} style={["text-white font-bold"]} />

        <div className={cn("flex items-center gap-[10px]")}>
          <Text text="Status:" style={["text-white"]} />
          <span
            className={cn(
              "rounded-[6px] px-[10px] py-[4px] text-[12px] font-bold",
              bookingStatus === "CONFIRMED" && "bg-(--color-lime) text-black",
              bookingStatus === "PENDING" && "bg-yellow-400 text-black",
              bookingStatus === "CANCELLED" && "bg-red-500 text-white",
            )}
          >
            {bookingStatus}
          </span>
        </div>

        {paymentType && (
          <Text
            text={`Metode Pembayaran: ${paymentType}`}
            style={["text-(--color-gray)"]}
          />
        )}

        {bookingStatus === "PENDING" && (
          <Text
            text="Jika Anda sudah melakukan pembayaran melalui Virtual Account / QRIS / e-wallet dengan kode bayar yang didapatkan, klik tombol di bawah atau tunggu beberapa detik untuk sinkronisasi otomatis."
            style={["text-white/80"]}
          />
        )}

        {bookingStatus === "CONFIRMED" && (
          <Text
            text="Pembayaran berhasil diterima dan booking Anda sudah dikonfirmasi."
            style={["text-(--color-lime)"]}
          />
        )}

        {bookingStatus === "CANCELLED" && (
          <Text
            text="Transaksi dibatalkan atau kedaluwarsa. Slot jadwal telah dilepaskan kembali."
            style={["text-red-400"]}
          />
        )}

        {pollError && (
          <Text text={pollError} style={["text-red-400"]} />
        )}

        {isChecking && <LoadingIndicator label="Memeriksa status pembayaran..." />}

        <div className={cn("mt-[8px] flex flex-wrap gap-[12px]")}>
          {bookingStatus === "PENDING" && (
            <Button
              name={isChecking ? "Memeriksa..." : "Cek Status Pembayaran"}
              disabled={isChecking}
              event={() => void checkPaymentStatus(true)}
            />
          )}

          {bookingStatus === "CONFIRMED" && (
            <Button
              name="Ke Beranda"
              event={() => router.replace("/beranda")}
            />
          )}

          {bookingStatus === "CANCELLED" && (
            <Button
              name="Booking Ulang"
              event={() => router.replace("/beranda/booking")}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default function BookingDetailPage() {
  return (
    <Suspense
      fallback={
        <div
          className={cn(
            "mx-auto flex min-h-screen max-w-[680px] flex-col justify-center px-[20px] py-[40px]",
          )}
        >
          <LoadingIndicator label="Memuat detail pembayaran..." />
        </div>
      }
    >
      <BookingDetailContent />
    </Suspense>
  );
}
