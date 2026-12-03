"use client";

import { Heading } from "@/app/components/headings/Heading";
import { BeritaCom } from "../Compound";
import { Text } from "@/app/components/headings/Text";
import { BookingForm, type BookingFormValues } from "./Compound";
import { cn } from "@/app/helper/util";
import { useLocalStorage } from "react-use";
import { useEffect, useState } from "react";
import { UserAuth } from "@/app/context/AuthContext";
import { getUser } from "@/app/actions/get-user";
import { getBookingDateAndTime } from "@/app/actions/get-booking";
import { alertError } from "@/app/components/alert/alert";
import { useRouter } from "next/navigation";
import { LoadingIndicator } from "@/app/components/feedback/LoadingIndicator";

function UserBooking() {
  const auth = UserAuth();

  const router = useRouter()

  // data state
  const [formData, setFormData] = useState<BookingFormValues>({
    tanggal: "",
    jam: "",
    waktu: "",
    lapangan: "",
  });

  const [user, setUser] = useState<Awaited<ReturnType<typeof getUser>>>(
    {} as Awaited<ReturnType<typeof getUser>>,
  );
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);

  // locale storage
  const [, setLocaleStorageBooking] = useLocalStorage("booking", {
    user: "",
    first_name: "",
    last_name: "",
    tanggal: "",
    jam: "",
    waktu: "",
    lapangan: "",
    checkout_created_at: "",
  });

  // handle change
  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "lapangan" ? { jam: "" } : {}),
    }));
  }

  // handle submit
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      !formData.tanggal ||
      !formData.jam ||
      !formData.waktu ||
      !formData.lapangan ||
      isCheckingAvailability
    ) {
      return;
    }
    if (!user.id) {
      await alertError(
        "Data akun tidak tersedia",
        "Silakan masuk kembali sebelum melakukan booking.",
      );
      return;
    }

    setIsCheckingAvailability(true);
    try {
      const booking = await getBookingDateAndTime(
        formData.tanggal,
        Number(formData.jam),
        Number(formData.lapangan),
      );

      if (booking.status === false) {
        await alertError("Jadwal tidak tersedia", booking.error);
      } else if (!booking.isBooked) {
        setLocaleStorageBooking({
          user: String(user.id),
          first_name: user.first_name,
          last_name: user.last_name,
          tanggal: formData.tanggal,
          jam: formData.jam,
          waktu: formData.waktu,
          lapangan: formData.lapangan,
          checkout_created_at: new Date().toISOString(),
        });

        router.push("/beranda/checkout");
      } else {
        await alertError(
          "UPS Booking Failed",
          "jadwal yang anda masukkan sudah terisi",
        );
      }
    } catch (error) {
      await alertError(
        "Gagal memeriksa jadwal",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    } finally {
      setIsCheckingAvailability(false);
    }
  }

  useEffect(() => {
    if (auth?.isLoading) return;

    let cancelled = false;
    async function getDataUser() {
      setIsLoadingUser(true);
      try {
        const userId = auth?.user?.id;
        if (!userId) return;

        const userData = await getUser(userId);
        if (!cancelled) setUser(userData);
      } catch (error) {
        if (!cancelled) {
          await alertError(
            "Gagal memuat data akun",
            error instanceof Error ? error.message : "Terjadi kesalahan.",
          );
        }
      } finally {
        if (!cancelled) setIsLoadingUser(false);
      }
    }

    void getDataUser();
    return () => {
      cancelled = true;
    };
  }, [auth?.user?.id, auth?.isLoading]);

  return (
    <div
      className={cn("flex flex-col gap-[15px] lg:flex-row lg:justify-between")}
    >
      {/* booking */}
      <div className={cn("max-w-[343px]", "flex flex-col gap-[15px]")}>
        <Heading text="Saatnya Bermain!" style={["text-(--color-lime)"]} />
        <Text
          style={["text-white"]}
          text="Isi dulu data-data dibawah untuk bermain."
        />
        <Heading text="Booking" style={["text-(--color-lime)"]} />
        {isLoadingUser ? (
          <LoadingIndicator label="Memuat data akun..." />
        ) : (
          <>
            <BookingForm
              submitEvent={handleSubmit}
              changeSelect={handleChange}
              change={handleChange}
              values={formData}
              isSubmitting={isCheckingAvailability}
            />
            {isCheckingAvailability && (
              <LoadingIndicator label="Memeriksa ketersediaan jadwal..." />
            )}
          </>
        )}
      </div>

      {/* berita */}
      <BeritaCom />
    </div>
  );
}

export default UserBooking;
