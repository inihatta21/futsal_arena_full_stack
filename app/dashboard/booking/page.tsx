"use client";

import {
  getAllBookings,
  getLapangan,
  getOperasional,
  updateBooking,
} from "@/app/actions/get-booking";
import { deleteBooking } from "@/app/actions/delete-booking";
import { supabase } from "@/app/supabase/supabase-client";
import {
  alertConfirm,
  alertError,
  alertSuccess,
} from "@/app/components/alert/alert";
import { CardDataBooking } from "@/app/components/cards/CardDataBooking";
import { LoadingIndicator } from "@/app/components/feedback/LoadingIndicator";
import { Heading } from "@/app/components/headings/Heading";
import { Text } from "@/app/components/headings/Text";
import EditBookingPopPup from "@/app/components/popup/EditBookingPopPup";
import { cn } from "@/app/helper/util";
import { closePopupAfterTransition } from "@/app/components/popup/usePopupTransition";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";

type Relation<T> = T | T[] | null;

type BookingRecord = {
  id: number;
  tanggal: string;
  waktu: number;
  jam: number;
  lapangan: number;
  user: number;
  users: Relation<{ first_name: string; last_name: string }>;
  jam_data: Relation<{ waktu: string }>;
  lapangan_data: Relation<{ nama_lapangan: string }>;
};

type BookingEditValues = {
  tanggal: string;
  jam: string;
  waktu: string;
  lapangan: string;
};

function firstRelation<T>(relation: Relation<T> | undefined) {
  return Array.isArray(relation) ? relation[0] : relation ?? undefined;
}

function formatBookingDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  if (
    !Number.isFinite(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return value;
  }

  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatBookingTime(value: string | undefined) {
  if (!value) return "-";

  const formatTime = (time: string) => {
    const match = time.match(/^\s*(\d{1,2}):([0-5]\d)(?::[0-5]\d)?\s*$/);
    if (!match || Number(match[1]) > 23) return null;

    return `${match[1].padStart(2, "0")}.${match[2]}`;
  };

  const range = value.split(/\s*[-–—]\s*/);
  if (range.length === 2) {
    const start = formatTime(range[0]);
    const end = formatTime(range[1]);
    if (start && end) return `${start}–${end} WITA`;
  }

  const time = formatTime(value);
  return time ? `${time} WITA` : value;
}

function BookingDataUser() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [jamOptions, setJamOptions] = useState<
    { id: number; label: string; lapangan: number; status: string }[]
  >([]);
  const [lapanganOptions, setLapanganOptions] = useState<
    { id: number; label: string }[]
  >([]);
  const [selectedBooking, setSelectedBooking] =
    useState<BookingRecord | null>(null);
  const [formData, setFormData] = useState<BookingEditValues>({
    tanggal: "",
    jam: "",
    waktu: "",
    lapangan: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingBookingId, setDeletingBookingId] = useState<number | null>(
    null,
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [realtimeError, setRealtimeError] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState("");
  const [userFilter, setUserFilter] = useState("");
  const requestVersion = useRef(0);

  const loadBookings = useCallback(async (showInitialLoader: boolean) => {
    const version = ++requestVersion.current;
    if (showInitialLoader) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }

    try {
      const [bookingResult, courts, times] = await Promise.all([
        getAllBookings(),
        getLapangan(),
        getOperasional(),
      ]);

      if (!bookingResult.status) {
        throw new Error(bookingResult.error);
      }
      if (!Array.isArray(courts) || !Array.isArray(times)) {
        throw new Error("Data lapangan atau jadwal tidak berhasil dimuat.");
      }

      if (version === requestVersion.current) {
        setBookings(bookingResult.bookings as BookingRecord[]);
        setJamOptions(
          times.map((item) => ({
            id: item.id,
            label: item.waktu,
            lapangan: item.lapangan,
            status: item.status,
          })),
        );
        setLapanganOptions(
          courts.map((item) => ({ id: item.id, label: item.nama_lapangan })),
        );
        setLoadError(null);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Terjadi kesalahan.";
      if (version === requestVersion.current) {
        setLoadError(message);
        await alertError("Gagal memuat data booking", message);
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
      if (active) void loadBookings(false);
    };

    const client = supabase();
    const channel = client
      .channel("dashboard-booking-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "booking" },
        refresh,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "users" },
        refresh,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "operasional" },
        refresh,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "lapangan" },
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
            error?.message ??
              "Koneksi realtime tidak tersedia. Data tetap dapat dimuat ulang secara manual.",
          );
        }
      });

    const initialLoad = window.setTimeout(() => {
      void loadBookings(true);
    }, 0);

    return () => {
      active = false;
      requestVersion.current += 1;
      window.clearTimeout(initialLoad);
      void client.removeChannel(channel);
    };
  }, [loadBookings]);

  function openEditPopup(booking: BookingRecord) {
    setSelectedBooking(booking);
    setFormData({
      tanggal: booking.tanggal,
      jam: String(booking.jam),
      waktu: String(booking.waktu),
      lapangan: String(booking.lapangan),
    });
  }

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = event.target;
    setFormData((current) => {
      if (name === "lapangan" && value !== current.lapangan) {
        return { ...current, lapangan: value, jam: "" };
      }

      return { ...current, [name]: value };
    });
  }

  const availableJamOptions = jamOptions
    .filter(
      (option) =>
        String(option.lapangan) === formData.lapangan &&
        (option.status === "enabled" || String(option.id) === formData.jam),
    )
    .map(({ id, label, status }) => ({
      id,
      label: status === "enabled" ? label : `${label} (nonaktif)`,
      disabled: status !== "enabled",
    }));

  const normalizedUserFilter = userFilter.trim().toLocaleLowerCase("id");
  const filteredBookings = bookings.filter((booking) => {
    const user = firstRelation(booking.users);
    const userName =
      `${user?.first_name ?? "Pengguna"} ${user?.last_name ?? ""}`.trim();
    const matchesDate = !dateFilter || booking.tanggal === dateFilter;
    const matchesUser =
      !normalizedUserFilter ||
      userName.toLocaleLowerCase("id").includes(normalizedUserFilter) ||
      String(booking.user).includes(normalizedUserFilter);
    return matchesDate && matchesUser;
  });

  async function handleDelete(booking: BookingRecord) {
    if (deletingBookingId !== null) return;

    const user = firstRelation(booking.users);
    const customerName =
      `${user?.first_name ?? "Pengguna"} ${user?.last_name ?? ""}`.trim();
    const confirmation = await alertConfirm(
      "Hapus booking?",
      `Booking ${customerName} tanggal ${formatBookingDate(booking.tanggal)} dan data pembayaran terkait akan dihapus.`,
    );

    if (!confirmation.isConfirmed) return;

    setDeletingBookingId(booking.id);
    try {
      const result = await deleteBooking(booking.id);
      if (!result.status) {
        if (result.bookingDeleted) {
          setBookings((current) =>
            current.filter((entry) => entry.id !== booking.id),
          );
          if (selectedBooking?.id === booking.id) setSelectedBooking(null);
        }
        await alertError("Gagal menghapus booking", result.error);
        return;
      }

      setBookings((current) =>
        current.filter((entry) => entry.id !== booking.id),
      );
      if (selectedBooking?.id === booking.id) setSelectedBooking(null);
      await alertSuccess(
        "Berhasil",
        "Booking dan data pembayaran terkait berhasil dihapus.",
      );
    } catch (error) {
      await alertError(
        "Gagal menghapus booking",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    } finally {
      setDeletingBookingId(null);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedBooking || isSaving) return;

    const selectedSlot = jamOptions.find(
      (option) =>
        String(option.id) === formData.jam &&
        String(option.lapangan) === formData.lapangan,
    );
    if (!selectedSlot || selectedSlot.status !== "enabled") {
      await alertError(
        "Pilih waktu main",
        "Pilih jadwal aktif yang tersedia untuk lapangan ini.",
      );
      return;
    }

    setIsSaving(true);
    try {
      const result = await updateBooking(selectedBooking.id, {
        tanggal: formData.tanggal,
        jam: Number(formData.jam),
        waktu: Number(formData.waktu),
        lapangan: Number(formData.lapangan),
      });

      if (!result.status) {
        await alertError("Gagal memperbarui booking", result.error);
        return;
      }

      closePopupAfterTransition(() => setSelectedBooking(null));
      await loadBookings(false);
      await alertSuccess("Berhasil", "Data booking berhasil diperbarui.");
    } catch (error) {
      await alertError(
        "Gagal memperbarui booking",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className={cn("flex flex-col gap-[25px]")}>
      <div>
        <Heading text="Data Booking" style={["text-(--color-lime)"]} />
        <Text style={["text-white"]} text="Semua data booking user." />
      </div>

      <div className={cn("grid w-full max-w-[900px] gap-[15px] sm:grid-cols-2")}>
        <label className={cn("flex flex-col gap-[6px]")}>
          <span className={cn("font-bold text-white")}>Filter tanggal</span>
          <input
            type="date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
            aria-label="Filter booking berdasarkan tanggal"
            className={cn(
              "w-full rounded-[10px] border-2 border-(--color-lime)",
              "bg-white px-[14px] py-[10px] text-black",
            )}
          />
        </label>

        <label className={cn("flex flex-col gap-[6px]")}>
          <span className={cn("font-bold text-white")}>Cari user</span>
          <input
            type="search"
            value={userFilter}
            onChange={(event) => setUserFilter(event.target.value)}
            placeholder="Ketik nama atau ID user"
            aria-label="Filter booking berdasarkan nama atau ID user"
            className={cn(
              "w-full rounded-[10px] border-2 border-(--color-lime)",
              "bg-white px-[14px] py-[10px] text-black",
            )}
          />
        </label>
      </div>

      {(dateFilter || userFilter) && (
        <button
          type="button"
          onClick={() => {
            setDateFilter("");
            setUserFilter("");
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
        <LoadingIndicator label="Memuat semua data booking..." />
      ) : loadError ? (
        <Text text={loadError} style={["text-red-500"]} />
      ) : bookings.length === 0 ? (
        <Text
          text="Belum ada data booking."
          style={["text-(--color-gray)"]}
        />
      ) : filteredBookings.length === 0 ? (
        <Text
          text="Tidak ada booking yang sesuai dengan filter."
          style={["text-(--color-gray)"]}
        />
      ) : (
        <>
          {isRefreshing && (
            <LoadingIndicator label="Memperbarui data booking..." />
          )}
          <div
            className={cn(
              "flex flex-col items-start gap-[15px]",
              "md:items-stretch",
            )}
          >
            {filteredBookings.map((booking, index) => {
              const user = firstRelation(booking.users);
              const field = firstRelation(booking.lapangan_data);
              const slot = firstRelation(booking.jam_data);

              return (
                <CardDataBooking
                  key={booking.id}
                  nomer={index + 1}
                  user={`${user?.first_name ?? "Pengguna"} ${user?.last_name ?? ""}`}
                  lapangan={field?.nama_lapangan ?? "-"}
                  tanggal={formatBookingDate(booking.tanggal)}
                  jam={formatBookingTime(slot?.waktu)}
                  waktu={`${booking.waktu} jam`}
                  onEdit={() => openEditPopup(booking)}
                  onDelete={() => void handleDelete(booking)}
                  isDeleting={deletingBookingId === booking.id}
                />
              );
            })}
          </div>
        </>
      )}

      {selectedBooking && (
        <EditBookingPopPup
          values={{
            ...formData,
            jam: availableJamOptions.some(
              (option) => String(option.id) === formData.jam,
            )
              ? formData.jam
              : "",
          }}
          jamOptions={availableJamOptions}
          lapanganOptions={lapanganOptions}
          isSaving={isSaving}
          onChange={handleChange}
          onClose={() => setSelectedBooking(null)}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}

export default BookingDataUser;
