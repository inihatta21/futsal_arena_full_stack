"use client";

import { getLapangan, getOperasional } from "@/app/actions/get-booking";
import { Button } from "@/app/components/buttons/Button";
import { Text } from "@/app/components/headings/Text";
import { LoadingIndicator } from "@/app/components/feedback/LoadingIndicator";
import { Input } from "@/app/components/inputs/Input";
import {
  SelectJam,
  SelectLapangan,
  SelectWaktu,
} from "@/app/components/inputs/Select";
import { supabase } from "@/app/supabase/supabase-client";
import { cn } from "@/app/helper/util";
import {
  getWitaDateTime,
  isBookingStartInFuture,
} from "@/app/helper/booking-time";
import { useEffect, useState } from "react";

export type BookingFormValues = {
  tanggal: string;
  jam: string;
  waktu: string;
  lapangan: string;
};

export function BookingForm({
  submitEvent,
  change,
  changeSelect,
  values,
  isSubmitting,
}: {
  submitEvent: React.FormEventHandler<HTMLFormElement>;
  change: React.ChangeEventHandler<HTMLInputElement>;
  changeSelect: React.ChangeEventHandler<HTMLSelectElement>;
  values: BookingFormValues;
  isSubmitting: boolean;
}) {
  const [operasional, setOperasional] = useState<
    Awaited<ReturnType<typeof getOperasional>>
  >([]);
  const [lapangan, setLapangan] = useState<
    Awaited<ReturnType<typeof getLapangan>>
  >([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(true);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  const availableSlots = operasional.filter(
    (item) =>
      item.status === "enabled" &&
      String(item.lapangan) === values.lapangan &&
      (!values.tanggal ||
        isBookingStartInFuture(values.tanggal, item.waktu, now)),
  );
  const isSelectedSlotAvailable = availableSlots.some(
    (item) => String(item.id) === values.jam,
  );
  const durations = Array.from({ length: 9 }, (_, index) => index + 1);

  useEffect(() => {
    const clockInterval = window.setInterval(() => setNow(new Date()), 30_000);
    let cancelled = false;

    async function loadBookingOptions(showLoader: boolean) {
      if (showLoader) setIsLoadingOptions(true);

      try {
        const [operasionalData, lapanganData] = await Promise.all([
          getOperasional(),
          getLapangan(),
        ]);
        if (!Array.isArray(operasionalData) || !Array.isArray(lapanganData)) {
          throw new Error("Data jadwal atau lapangan tidak berhasil dimuat.");
        }

        if (!cancelled) {
          setOperasional(operasionalData);
          setLapangan(lapanganData);
          setOptionsError(null);
        }
      } catch (error) {
        if (!cancelled) {
          setOptionsError(
            error instanceof Error ? error.message : "Terjadi kesalahan.",
          );
        }
      } finally {
        if (!cancelled && showLoader) setIsLoadingOptions(false);
      }
    }

    void loadBookingOptions(true);
    const client = supabase();
    const channel = client
      .channel("user-booking-options-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "operasional" },
        () => void loadBookingOptions(false),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "lapangan" },
        () => void loadBookingOptions(false),
      )
      .subscribe();

    return () => {
      cancelled = true;
      window.clearInterval(clockInterval);
      void client.removeChannel(channel);
    };
  }, []);

  return (
    <form
      method="POST"
      onSubmit={submitEvent}
      className={cn("flex flex-col gap-[15px]")}
    >
      <Input
        change={change}
        type="date"
        name="tanggal"
        label="Tanggal"
        subLabel="Kapan kamu akan bermain"
        placeholder="DD/MM/YYYY"
        value={values.tanggal}
        min={getWitaDateTime(now).date}
        required
      />

      {isLoadingOptions ? (
        <LoadingIndicator label="Memuat jadwal dan lapangan..." />
      ) : optionsError ? (
        <Text text={optionsError} style={["text-red-500"]} />
      ) : (
        <>
          <SelectLapangan
            name="lapangan"
            change={changeSelect}
            data={lapangan}
            label="Lapangan"
            subLabel="Kamu mau bermain di lapangan mana?"
            value={values.lapangan}
          />

          <SelectJam
            name="jam"
            change={changeSelect}
            label="Waktu"
            subLabel="Pilih jadwal operasional yang masih aktif."
            data={availableSlots}
            disabled={!values.lapangan || availableSlots.length === 0}
            value={values.jam}
          />

          {values.lapangan && availableSlots.length === 0 && (
            <Text
              text="Tidak ada jadwal aktif untuk lapangan ini."
              style={["text-amber-400"]}
            />
          )}

          <SelectWaktu
            name="waktu"
            change={changeSelect}
            data={durations}
            label="Jam"
            subLabel="Berapa lama kamu akan bermain?"
            value={values.waktu}
          />
        </>
      )}

      <Text
        text="Pastikan informasi diatas sudah sesuai dengan jadwal bermain yang anda ingin. Periksa terlebih dahulu sebelum melanjutkan."
        style={["text-white"]}
      />

      {!isLoadingOptions && !optionsError && (
        <div>
          <Button
            name={isSubmitting ? "Memeriksa..." : "Booking"}
            type="submit"
            disabled={
              isSubmitting ||
              !values.tanggal ||
              !values.lapangan ||
              !isSelectedSlotAvailable ||
              !values.waktu ||
              availableSlots.length === 0
            }
          />
        </div>
      )}
    </form>
  );
}
