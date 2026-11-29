"use client";

import { Title } from "@/app/components/titles/Title";
import { cn, convertToRupiah } from "@/app/helper/util";
import Image from "next/image";
import CloseIcon from "@/app/assets/x.svg";
import { Heading } from "../components/headings/Heading";
import Link from "next/link";
import { Button } from "../components/buttons/Button";
import { Text } from "../components/headings/Text";
import { DataBeritaType } from "../types/data-type";
import { CardBerita } from "../components/cards/CardBerita";
import { CardUserBooking } from "../components/cards/CardUserBooking";
import { LoadingIndicator } from "../components/feedback/LoadingIndicator";
import { getBerita } from "../actions/get-berita";
import { supabase } from "../supabase/supabase-client";
import { alertError } from "../components/alert/alert";
import { useCallback, useEffect, useRef, useState } from "react";
import NewsDetailPopPup from "../components/popup/NewsDetailPopPup";

type BookingCardData = {
  users:
    | { first_name: string; last_name: string }
    | { first_name: string; last_name: string }[]
    | null;
  tanggal: string;
  jam: number;
  jam_data: { waktu: string } | { waktu: string }[] | null;
  waktu: number;
  pembayaran: { total_bayar: number } | { total_bayar: number }[] | null;
  lapangan_data:
    | { nama_lapangan: string }
    | { nama_lapangan: string }[]
    | null;
};

function firstRelation<T>(relation: T | T[] | null | undefined) {
  return Array.isArray(relation) ? relation[0] : relation ?? undefined;
}

function formatBookingDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function LinkIcon({
  icon,
  name,
  navigate,
  isClose,
}: {
  icon: string;
  name: string;
  navigate: string;
  isClose?: () => void;
}) {
  return (
    <div className={cn("text-white", "flex items-center gap-[15px]")}>
      <Image src={icon} alt={name} width={23} height={23} />
      <Link onClick={isClose} href={navigate}>
        {name}
      </Link>
    </div>
  );
}

export function UserProfile({
  first_name,
  last_name,
  profile,
  isLoading = false,
}: {
  first_name: string;
  last_name: string;
  profile?: string;
  isLoading?: boolean;
}) {
  return (
    <div className={cn("flex gap-[15px] items-center")}>
      <Image
        src={profile || "/user.png"}
        alt="profile"
        width={40}
        height={40}
        unoptimized={Boolean(profile?.startsWith("https://"))}
        className={cn(
          "rounded-full",
          "object-cover",
          "border-1 border-(--color-lime)",
        )}
      />
      {isLoading ? (
        <LoadingIndicator label="Memuat profil..." />
      ) : (
        <Heading
          style={["text-white"]}
          type="heading2"
          text={`${first_name} ${last_name}`}
        />
      )}
    </div>
  );
}

export function Menu({
  first_name,
  last_name,
  profile = "",
  isOpen = false,
  isClose,
  logout,
  isLoading = false,
}: {
  first_name: string;
  last_name: string;
  profile?: string;
  isOpen?: boolean;
  isClose?: () => void;
  logout?: () => void
  isLoading?: boolean
}) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between",
        "px-[25px] py-[53px] md:px-[45px]",
        "bg-black",
        "w-full h-screen",
        "fixed z-100",

        // transisi
        "transition-transform duration-300 ease-in-out",
        isOpen ? "translate-x-0" : "translate-x-full",
      )}
    >
      <div className={cn("flex flex-col gap-[40px]")}>
        <div className={cn("flex justify-between")}>
          <Title type="medium" />
          <Image
            onClick={isClose}
            src={CloseIcon}
            alt="close"
            width={24}
            height={24}
          />
        </div>
        <UserProfile
          profile={profile}
          last_name={last_name}
          first_name={first_name}
          isLoading={isLoading}
        />
        <div className={cn("flex flex-col gap-[35px]")}>
          <LinkIcon
            isClose={isClose}
            navigate="/beranda"
            icon="/home.svg"
            name="Dashboard"
          />
          <LinkIcon
            isClose={isClose}
            navigate="/beranda/profile"
            icon="/user.svg"
            name="Profile"
          />
          <LinkIcon
            isClose={isClose}
            navigate="/beranda/booking"
            icon="/shopping-cart.svg"
            name="Booking"
          />
        </div>
        <div>
          <Button event={logout} name="Logout" />
        </div>
      </div>
      <div className={cn("flex gap-[15px] items-center")}>
        <Image src={"/whatsapp.png"} alt="bantuan" width={24} height={24} />
        <Text
          style={["text-(--color-white)"]}
          type="mini"
          text="Bantuan : 08973643744"
        />
      </div>
    </div>
  );
}

export function Navbar({
  first_name,
  last_name,
  profile = "",
  isOpen,
  isLoading = false,
}: {
  first_name: string;
  last_name: string;
  profile?: string;
  isOpen: () => void;
  isLoading?: boolean;
}) {
  return (
    <nav
      className={cn(
        "bg-(--color-black-sec)",
        "px-[25px] py-[10px] md:py-[10px] md:px-[45px]",
        "w-screen",
      )}
    >
      <div className={cn("flex justify-between items-center")}>
        <div className={cn("lg:hidden")}>
          <Title type="medium" />
        </div>
        <div className={cn("lg:hidden")}>
          <Image
            onClick={isOpen}
            src={"/menu.svg"}
            alt="menu"
            width={24}
            height={24}
          />
        </div>
      </div>
      <div
        className={cn(
          "hidden lg:flex items-center lg:pe-[320px] xl:pe-[390px] justify-end",
        )}
      >
        <UserProfile
          first_name={first_name}
          last_name={last_name}
          profile={profile}
          isLoading={isLoading}
        />
      </div>
    </nav>
  );
}

export function SideBar({ isClose, logout }: { isClose?: () => void, logout?: () => void }) {
  return (
    <div
      className={cn(
        "border-e-1 border-gray-400",
        "py-[90px] px-[90px]",
        "flex flex-col justify-between",
        "h-screen",
      )}
    >
      <div className={cn("flex flex-col gap-[50px]")}>
        <Title type="medium" />
        <div className={cn("flex flex-col gap-[50px]")}>
          <LinkIcon
            isClose={isClose}
            navigate="/beranda"
            icon="/home.svg"
            name="Dashboard"
          />
          <LinkIcon
            isClose={isClose}
            navigate="/beranda/profile"
            icon="/user.svg"
            name="Profile"
          />
          <LinkIcon
            isClose={isClose}
            navigate="/beranda/booking"
            icon="/shopping-cart.svg"
            name="Booking"
          />
        </div>
        <div>
          <Button event={logout} name="Logout" />
        </div>
      </div>
      <div className={cn("flex gap-[15px] items-center")}>
        <Image src={"/whatsapp.png"} alt="bantuan" width={24} height={24} />
        <Text
          style={["text-(--color-white)"]}
          type="mini"
          text="Bantuan : 08973643744"
        />
      </div>
    </div>
  );
}

export function BeritaCom() {
  const [data, setData] = useState<DataBeritaType[]>([]);
  const [selectedNews, setSelectedNews] = useState<DataBeritaType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const requestVersion = useRef(0);

  const loadNews = useCallback(async (initial = false) => {
    const version = ++requestVersion.current;
    if (initial) setIsLoading(true);

    try {
      const news = await getBerita();
      if (version === requestVersion.current) {
        setData(news as DataBeritaType[]);
        setLoadError(null);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Terjadi kesalahan.";
      if (version === requestVersion.current) {
        setLoadError(message);
        await alertError("Gagal memuat berita", message);
      }
    } finally {
      if (version === requestVersion.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const client = supabase();
    const channel = client
      .channel("user-berita-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "berita" },
        () => {
          if (active) void loadNews();
        },
      )
      .subscribe();

    const initialLoad = window.setTimeout(() => {
      void loadNews(true);
    }, 0);

    return () => {
      active = false;
      requestVersion.current += 1;
      window.clearTimeout(initialLoad);
      void client.removeChannel(channel);
    };
  }, [loadNews]);

  return (
    <>
      <div className={cn("flex flex-col gap-[15px]", "w-full lg:w-[331px]")}>
        {" "}
        <Heading type="heading1" text="Berita" style={["text-(--color-white)"]} />
        <div className={cn("flex flex-col gap-[15px]")}>
          {isLoading ? (
            <LoadingIndicator label="Memuat berita..." />
          ) : loadError ? (
            <Text style={["text-red-500"]} text={loadError} />
          ) : data.length === 0 ? (
            <Text style={["text-(--color-gray)"]} text="Belum ada berita" />
          ) : (
            data.map((data) => (
              <CardBerita
                key={data.id}
                judul={data.judul}
                informasi={data.informasi}
                onClick={() => setSelectedNews(data)}
              />
            ))
          )}
        </div>
      </div>
      {selectedNews && (
        <NewsDetailPopPup
          judul={selectedNews.judul}
          informasi={selectedNews.informasi}
          onClose={() => setSelectedNews(null)}
        />
      )}
    </>
  );
}

export function DataBookingCom({
  data,
  isLoading = false,
}: {
  data: BookingCardData[];
  isLoading?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap content-start items-start gap-[15px]",
        "w-full max-w-full md:max-w-[750px]",
        "lg:overflow-y-scroll lg:[scrollbar-width:none] lg:[-ms-overflow-style:none] lg:[&::-webkit-scrollbar]:hidden",
        "lg:h-[570px]",
      )}
    >
      {isLoading ? (
        <LoadingIndicator label="Memuat jadwal..." />
      ) : data.length === 0 ? (
        <Text
          text="Anda belum melakukan booking"
          style={["text-(--color-gray)"]}
        />
      ) : (
        data.map((data, index) => {
          const user = firstRelation(data.users);
          const slot = firstRelation(data.jam_data);
          const payment = firstRelation(data.pembayaran);
          const court = firstRelation(data.lapangan_data);

          return (
            <CardUserBooking
              key={index}
              user={`${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim() || "Pengguna"}
              tanggal={formatBookingDate(data.tanggal)}
              jam={slot?.waktu ?? "Jadwal tidak tersedia"}
              waktu={data.waktu}
              total_bayar={
                payment
                  ? convertToRupiah(payment.total_bayar)
                  : "Data pembayaran tidak tersedia"
              }
              lapangan={court?.nama_lapangan ?? "Lapangan tidak tersedia"}
            />
          );
        })
      )}
    </div>
  );
}
