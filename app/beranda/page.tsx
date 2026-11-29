"use client";

import { useEffect, useState } from "react";
import { Heading } from "../components/headings/Heading";
import { Text } from "../components/headings/Text";
import { cn } from "../helper/util";
import { BeritaCom, DataBookingCom } from "./Compound";
import { getBookingUser } from "../actions/get-booking";
import { UserAuth } from "../context/AuthContext";
import { getUser } from "../actions/get-user";
import { alertError } from "../components/alert/alert";

type Relation<T> = T | T[] | null;

type UserBooking = {
  users: Relation<{
    first_name: string;
    last_name: string;
    profile: string | null;
  }>;
  tanggal: string;
  jam: number;
  jam_data: Relation<{ waktu: string }>;
  waktu: number;
  pembayaran: Relation<{ total_bayar: number }>;
  lapangan_data: Relation<{ nama_lapangan: string }>;
};

function BerandaUser() {
  const auth = UserAuth();
  const userId = auth?.user?.id

  // state data
  const [booking, setBooking] = useState<UserBooking[]>([]);
  const [isLoadingBooking, setIsLoadingBooking] = useState(true);

  // get user
  useEffect(() => {
    if (auth?.isLoading) return;

    let cancelled = false;
    async function getDetailBooking() {
      setIsLoadingBooking(true);
      try {
        if (!userId) {
          setBooking([]);
          return;
        }

        const user = await getUser(userId);
        const bookingUser = await getBookingUser(user.id);
        if (!cancelled) {
          setBooking(bookingUser as UserBooking[]);
        }
      } catch (error) {
        if (!cancelled) {
          setBooking([]);
          await alertError(
            "Gagal memuat jadwal",
            error instanceof Error ? error.message : "Terjadi kesalahan.",
          );
        }
      } finally {
        if (!cancelled) setIsLoadingBooking(false);
      }
    }

    void getDetailBooking();
    return () => {
      cancelled = true;
    };
  }, [userId, auth?.isLoading]);

  return (
    <div
      className={cn(
        "flex flex-col gap-[15px] lg:flex-row-reverse lg:justify-between",
      )}
    >
      {/* berita */}
      <div className={cn("flex flex-col gap-[15px]")}>
        <BeritaCom />
      </div>

      <div className={cn("flex flex-col gap-[15px]", "lg:w-full")}>
        <div className={cn("flex flex-col gap-[11px]")}>
          <Heading
            style={["text-(--color-lime)"]}
            text="Selamat Datang, siap bermain hari ini?"
          />
          <Text
            text="Periksa Jadwal anda. Jangan sampai jadwal terlewat."
            style={["text-white"]}
          />
        </div>
        {/* booking */}
        <div
          className={cn("flex flex-col gap-[15px]", "pb-[200px] lg:pb-[0px]")}
        >
          <Heading text="Jadwal Bermain" style={["text-(--color-lime)"]} />
          <DataBookingCom
            data={booking}
            isLoading={isLoadingBooking}
          />
        </div>
      </div>
    </div>
  );
}

export default BerandaUser;
