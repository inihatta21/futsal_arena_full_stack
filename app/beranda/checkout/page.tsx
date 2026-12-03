"use client";

import { Heading } from "@/app/components/headings/Heading";
import { Text } from "@/app/components/headings/Text";
import { cn } from "@/app/helper/util";
import { DetailCheckout } from "./Compound";
import { BeritaCom } from "../Compound";
import { useEffect, useState } from "react";
import {
  createBooking,
  createPembayaran,
  getBookingDateAndTime,
  getLapangan,
  getOperasional,
} from "@/app/actions/get-booking";
import { useLocalStorage } from "react-use";
import {
  CreateBookingType,
  CreatePembayaranType,
  DataBookingType,
} from "@/app/types/data-type";
import Script from "next/script";
import { UserAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import { LoadingIndicator } from "@/app/components/feedback/LoadingIndicator";
import { alertError } from "@/app/components/alert/alert";

declare global {
  interface Window {
    snap: {
      pay: (
        token: string,
        options: {
          onSuccess: (result: {
            payment_type: string;
            order_id: string;
          }) => void | Promise<void>;
        },
      ) => void;
    };
  }
}

function Checkout() {
  const auth = UserAuth();

  const [dataHelp, setDataHelp] = useState<{
    lapangan?: string;
    jam?: string;
    total_bayar: number;
  }>({ total_bayar: 0 });
  const [isLoadingCheckoutData, setIsLoadingCheckoutData] = useState(true);
  const [checkoutDataError, setCheckoutDataError] = useState<string | null>(
    null,
  );
  const [isLoadingTransaction, setIsLoadingTransaction] = useState(false);

  const router = useRouter();

  // locale storage data
  const [bookingStorage, setBookingStorage, removeBookingStorage] =
    useLocalStorage("booking", {
      user: "",
      first_name: "",
      last_name: "",
      tanggal: "",
      jam: "",
      waktu: "",
      lapangan: "",
    });

  function cancelCheckout() {
    removeBookingStorage();
    router.push("/beranda/booking");
  }

  // detail checkout
  const detailCheckout: DataBookingType = {
    id: bookingStorage?.user ?? "",
    first_name: bookingStorage?.first_name ?? "",
    last_name: bookingStorage?.last_name ?? "",
    tanggal: bookingStorage?.tanggal ?? "",
    jam: dataHelp.jam ?? "",
    waktu: parseInt(bookingStorage?.waktu ?? "0", 10),
    lapangan: dataHelp.lapangan ?? "",
    total_bayar: dataHelp.total_bayar,
  };

  // handle click
  async function transactionPopUp() {
    if (isLoadingTransaction) return;

    setIsLoadingTransaction(true);
    try {
      const bookingAvailability = await getBookingDateAndTime(
        bookingStorage?.tanggal ?? "",
        parseInt(bookingStorage?.jam ?? "0", 10),
        parseInt(bookingStorage?.lapangan ?? "0", 10),
      );
      if (bookingAvailability.status === false) {
        await alertError("Jadwal tidak tersedia", bookingAvailability.error);
        return;
      }
      if (bookingAvailability.isBooked) {
        await alertError(
          "Jadwal sudah terisi",
          "Silakan kembali dan pilih jadwal lain.",
        );
        return;
      }

      const request = await fetch("/api/transaction", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          total_bayar: detailCheckout.total_bayar,
          user: {
            first_name: detailCheckout.first_name,
            last_name: detailCheckout.last_name,
            email: auth?.user?.email,
          },
        }),
      });

      if (!request.ok) {
        throw new Error("Token pembayaran tidak berhasil dibuat.");
      }

      const response: { token?: string } = await request.json();
      if (!response.token) {
        throw new Error("Token pembayaran tidak ditemukan.");
      }

      window.snap.pay(response.token, {
        onSuccess: async (result) => {
          const pembayaranRequest: CreatePembayaranType = {
            total_bayar: dataHelp.total_bayar,
            metode_pembayaran: result.payment_type,
            order_id: result.order_id,
            user: parseInt(bookingStorage?.user ?? ""),
          };

          const insertPembayaran = await createPembayaran(pembayaranRequest);

          if (!insertPembayaran.status) {
            console.error(insertPembayaran.error);
            return;
          }

          const bookingRequest: CreateBookingType = {
            tanggal: bookingStorage?.tanggal ?? "",
            jam: parseInt(bookingStorage?.jam ?? "0"),
            waktu: parseInt(bookingStorage?.waktu ?? "0"),
            lapangan: parseInt(bookingStorage?.lapangan ?? "0"),
            id_pembayaran: insertPembayaran.data.id,
            user: parseInt(bookingStorage?.user ?? ""),
          };

          const insertBooking = await createBooking(bookingRequest);

          if (!insertBooking.status) {
            await alertError(
              "Booking gagal disimpan",
              insertBooking.error ?? "Jadwal tidak lagi tersedia.",
            );
            return;
          }

          setBookingStorage({
            user: "",
            first_name: "",
            last_name: "",
            tanggal: "",
            jam: "",
            waktu: "",
            lapangan: "",
          });
          router.push("/beranda");
        },
      });
    } catch (error) {
      await alertError(
        "Gagal memulai pembayaran",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    } finally {
      setIsLoadingTransaction(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadCheckoutData() {
      try {
        const [lapangan, operasional] = await Promise.all([
          getLapangan(),
          getOperasional(),
        ]);
        if (!Array.isArray(lapangan) || !Array.isArray(operasional)) {
          throw new Error("Data lapangan dan jadwal tidak berhasil dimuat.");
        }

        const lapanganSpek = lapangan.find(
          (item) => item.id === parseInt(bookingStorage?.lapangan ?? ""),
        );
        const operasionalSpek = operasional.find(
          (item) => item.id === parseInt(bookingStorage?.jam ?? ""),
        );

        if (!cancelled) {
          setDataHelp({
            lapangan: lapanganSpek?.nama_lapangan,
            jam: operasionalSpek?.waktu,
            total_bayar:
              (lapanganSpek?.harga ?? 0) *
              parseInt(bookingStorage?.waktu ?? "0"),
          });
        }
      } catch (error) {
        if (!cancelled) {
          const message =
            error instanceof Error ? error.message : "Terjadi kesalahan.";
          setCheckoutDataError(message);
          await alertError("Gagal memuat data checkout", message);
        }
      } finally {
        if (!cancelled) setIsLoadingCheckoutData(false);
      }
    }

    void loadCheckoutData();
    return () => {
      cancelled = true;
    };
  }, [bookingStorage?.jam, bookingStorage?.lapangan, bookingStorage?.waktu]);

  return (
    <>
      <Script
        src={process.env.NEXT_PUBLIC_MIDTRANS_SNAP_URL}
        data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
        strategy="lazyOnload"
      />
      <div
        className={cn(
          "flex flex-col gap-[20px]",
          "lg:flex-row lg:items-start lg:justify-between",
        )}
      >
        <div className={cn("flex flex-col gap-[25px]")}>
          {/* Title */}
          <div className={cn("flex flex-col gap-[6px]")}>
            <Heading
              style={["text-(--color-lime)"]}
              text="Tinggal satu langkah lagi"
            />
            <Text
              style={["text-white"]}
              text="Selesaikan booking anda sekarang! sebelum diambil orang."
            />
          </div>

          {/* data checkout */}
          <div
            className={cn("flex w-full flex-col gap-[15px] lg:max-w-[700px]")}
          >
            <Heading text="Checkout" style={["text-(--color-lime)"]} />

            {isLoadingCheckoutData ? (
              <LoadingIndicator label="Memuat detail checkout..." />
            ) : checkoutDataError ? (
              <Text text={checkoutDataError} style={["text-red-500"]} />
            ) : (
              <>
                {isLoadingTransaction ? (
                  <LoadingIndicator label="Menyiapkan pembayaran..." />
                ) : (
                  <DetailCheckout
                    click={transactionPopUp}
                    cancel={cancelCheckout}
                    data={detailCheckout}
                  />
                )}
              </>
            )}
          </div>
        </div>

        {/* berita */}
        <div className={cn("w-full lg:max-w-[331px]")}>
          <BeritaCom />
        </div>
      </div>
    </>
  );
}

export default Checkout;
