"use client";

import { Heading } from "@/app/components/headings/Heading";
import { Text } from "@/app/components/headings/Text";
import { cn } from "@/app/helper/util";
import { DetailCheckout } from "./Compound";
import { BeritaCom } from "../Compound";
import { useCallback, useEffect, useRef, useState } from "react";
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
import {
  alertError,
  alertSuccess,
} from "@/app/components/alert/alert";

const midtransClientKey =
  process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY?.trim() ?? "";
const midtransSnapUrl = midtransClientKey.startsWith("SB-")
  ? "https://app.sandbox.midtrans.com/snap/snap.js"
  : "https://app.midtrans.com/snap/snap.js";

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
          onPending?: (result: {
            payment_type: string;
            order_id: string;
          }) => void;
          onClose: () => void;
        },
      ) => void;
    };
  }
}

type CheckoutBookingStorage = {
  user: string;
  first_name: string;
  last_name: string;
  tanggal: string;
  jam: string;
  waktu: string;
  lapangan: string;
  checkout_created_at: string;
  pending_order_id?: string;
};

const CHECKOUT_EXPIRATION_MS = 2 * 60 * 60 * 1000;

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
  const [isCheckoutSessionReady, setIsCheckoutSessionReady] = useState(false);

  const router = useRouter();
  const finalizedOrders = useRef(new Set<string>());
  const pollingOrders = useRef(new Set<string>());
  const isMounted = useRef(true);
  const returnedOrderId = useRef<string | null>(null);
  const checkoutCompleted = useRef(false);

  // locale storage data
  const [bookingStorage, setBookingStorage, removeBookingStorage] =
    useLocalStorage<CheckoutBookingStorage>("booking", {
      user: "",
      first_name: "",
      last_name: "",
      tanggal: "",
      jam: "",
      waktu: "",
      lapangan: "",
      checkout_created_at: "",
    });
  const isCheckoutDataValid = Boolean(
    bookingStorage?.user &&
      bookingStorage?.tanggal &&
      bookingStorage?.jam &&
      bookingStorage?.waktu &&
      bookingStorage?.lapangan &&
      bookingStorage?.checkout_created_at,
  );

  function cancelCheckout() {
    removeBookingStorage();
    router.push("/beranda/booking");
  }

  const finalizeSuccessfulPayment = useCallback(
    async (orderId: string, paymentType: string) => {
      if (finalizedOrders.current.has(orderId)) return;
      finalizedOrders.current.add(orderId);

      try {
        const pembayaranRequest: CreatePembayaranType = {
          total_bayar: dataHelp.total_bayar,
          metode_pembayaran: paymentType,
          order_id: orderId,
          user: parseInt(bookingStorage?.user ?? ""),
        };

        const insertPembayaran = await createPembayaran(pembayaranRequest);
        if (!insertPembayaran.status) {
          throw new Error(
            "Data pembayaran berhasil diproses tetapi gagal disimpan.",
          );
        }

        const bookingRequest: CreateBookingType = {
          tanggal: bookingStorage?.tanggal ?? "",
          jam: parseInt(bookingStorage?.jam ?? "0", 10),
          waktu: parseInt(bookingStorage?.waktu ?? "0", 10),
          lapangan: parseInt(bookingStorage?.lapangan ?? "0", 10),
          id_pembayaran: insertPembayaran.data.id,
          user: parseInt(bookingStorage?.user ?? ""),
        };

        const insertBooking = await createBooking(bookingRequest);
        if (!insertBooking.status) {
          throw new Error(
            `Pembayaran berhasil, tetapi booking gagal disimpan: ${insertBooking.error ?? "Jadwal tidak lagi tersedia."}`,
          );
        }

        checkoutCompleted.current = true;
        setBookingStorage({
          user: "",
          first_name: "",
          last_name: "",
          tanggal: "",
          jam: "",
          waktu: "",
          lapangan: "",
          checkout_created_at: "",
        });
        await alertSuccess(
          "Pembayaran berhasil",
          "Pembayaran dan booking Anda berhasil dikonfirmasi.",
        );
        router.replace("/beranda");
      } catch (error) {
        finalizedOrders.current.delete(orderId);
        await alertError(
          "Pembayaran berhasil, tetapi booking perlu diperiksa",
          error instanceof Error ? error.message : "Terjadi kesalahan.",
        );
      }
    },
    [
      bookingStorage,
      dataHelp.total_bayar,
      router,
      setBookingStorage,
    ],
  );

  const monitorClosedTransaction = useCallback(
    async (orderId: string) => {
      if (pollingOrders.current.has(orderId)) return;
      pollingOrders.current.add(orderId);

      try {
        for (
          let attempt = 0;
          attempt < 180 && isMounted.current;
          attempt += 1
        ) {
          if (attempt > 0) {
            await new Promise((resolve) => window.setTimeout(resolve, 5000));
          }
          if (!isMounted.current || finalizedOrders.current.has(orderId)) {
            return;
          }

          const response = await fetch(
            `/api/transaction?order_id=${encodeURIComponent(orderId)}`,
            { cache: "no-store" },
          );
          if (!response.ok) continue;

          const status: {
            transaction_status?: string;
            payment_type?: string;
            fraud_status?: string;
          } = await response.json();

          if (
            status.transaction_status === "settlement" ||
            (status.transaction_status === "capture" &&
              status.fraud_status !== "challenge")
          ) {
            await finalizeSuccessfulPayment(
              orderId,
              status.payment_type ?? "Midtrans",
            );
            return;
          }
          if (
            ["cancel", "deny", "expire", "failure"].includes(
              status.transaction_status ?? "",
            )
          ) {
            removeBookingStorage();
            await alertError(
              "Pembayaran gagal",
              "Transaksi Midtrans gagal atau kedaluwarsa. Silakan buat booking kembali.",
            );
            if (isMounted.current) router.replace("/beranda/booking");
            return;
          }
        }
      } catch (error) {
        console.error("Gagal memantau status pembayaran:", error);
      } finally {
        pollingOrders.current.delete(orderId);
      }
    },
    [finalizeSuccessfulPayment, removeBookingStorage, router],
  );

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
          booking: {
            user: bookingStorage?.user,
            tanggal: bookingStorage?.tanggal,
            jam: bookingStorage?.jam,
            waktu: bookingStorage?.waktu,
            lapangan: bookingStorage?.lapangan,
          },
        }),
      });

      if (!request.ok) {
        const errorResponse = (await request.json()) as { error?: string };
        throw new Error(
          errorResponse.error ?? "Token pembayaran tidak berhasil dibuat.",
        );
      }

      const response: { token?: string; order_id?: string } =
        await request.json();
      if (!response.token) {
        throw new Error("Token pembayaran tidak ditemukan.");
      }
      if (!response.order_id) {
        throw new Error("ID transaksi pembayaran tidak ditemukan.");
      }
      const transactionOrderId = response.order_id;
      if (bookingStorage) {
        setBookingStorage({
          ...bookingStorage,
          pending_order_id: transactionOrderId,
        });
      }

      window.snap.pay(response.token, {
        onSuccess: () => {
          router.replace(`/bookings/${encodeURIComponent(transactionOrderId)}`);
        },
        onPending: () => {
          router.replace(`/bookings/${encodeURIComponent(transactionOrderId)}`);
        },
        onClose: () => {
          router.replace(`/bookings/${encodeURIComponent(transactionOrderId)}`);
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
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isCheckoutDataValid) {
      if (checkoutCompleted.current) return;

      removeBookingStorage();
      router.replace("/beranda/booking");
      return;
    }

    const createdAt = Date.parse(
      bookingStorage?.checkout_created_at ?? "",
    );
    const elapsed = Date.now() - createdAt;
    if (
      !Number.isFinite(createdAt) ||
      elapsed >= CHECKOUT_EXPIRATION_MS ||
      elapsed < 0
    ) {
      removeBookingStorage();
      router.replace("/beranda/booking");
      return;
    }

    const readyTimeout = window.setTimeout(
      () => setIsCheckoutSessionReady(true),
      0,
    );
    const timeout = window.setTimeout(() => {
      removeBookingStorage();
      router.replace("/beranda/booking");
    }, CHECKOUT_EXPIRATION_MS - elapsed);

    return () => {
      window.clearTimeout(readyTimeout);
      window.clearTimeout(timeout);
    };
  }, [
    bookingStorage?.checkout_created_at,
    isCheckoutDataValid,
    removeBookingStorage,
    router,
  ]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get("order_id");
    if (!orderId || !/^TRANSACTION-\d{13}-\d{4}$/.test(orderId)) return;

    returnedOrderId.current = orderId;
    window.history.replaceState(
      window.history.state,
      "",
      "/beranda/checkout",
    );
  }, []);

  useEffect(() => {
    const orderId = returnedOrderId.current ?? bookingStorage?.pending_order_id;
    if (
      !isCheckoutSessionReady ||
      !isCheckoutDataValid ||
      isLoadingCheckoutData ||
      !orderId
    ) {
      return;
    }

    returnedOrderId.current = null;
    void monitorClosedTransaction(orderId);
  }, [
    bookingStorage?.pending_order_id,
    isCheckoutDataValid,
    isCheckoutSessionReady,
    isLoadingCheckoutData,
    monitorClosedTransaction,
  ]);

  useEffect(() => {
    if (!isCheckoutSessionReady || !isCheckoutDataValid) return;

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
  }, [
    bookingStorage?.jam,
    bookingStorage?.lapangan,
    bookingStorage?.waktu,
    isCheckoutDataValid,
    isCheckoutSessionReady,
  ]);

  if (!isCheckoutSessionReady || !isCheckoutDataValid) {
    return <LoadingIndicator label="Memeriksa data checkout..." />;
  }

  return (
    <>
      <Script
        src={midtransSnapUrl}
        data-client-key={midtransClientKey}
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
