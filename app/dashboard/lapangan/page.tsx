"use client";

import {
  createLapangan,
  deleteLapangan,
  getLapangan,
  updateLapangan,
} from "@/app/actions/get-booking";
import { alertConfirm, alertError, alertSuccess } from "@/app/components/alert/alert";
import { Button } from "@/app/components/buttons/Button";
import { CardDataLapangan } from "@/app/components/cards/CardDataLapangan";
import { LoadingIndicator } from "@/app/components/feedback/LoadingIndicator";
import { Heading } from "@/app/components/headings/Heading";
import { Text } from "@/app/components/headings/Text";
import LapanganPopPup, {
  type LapanganFormData,
} from "@/app/components/popup/LapanganPopPup";
import { supabase } from "@/app/supabase/supabase-client";
import { cn } from "@/app/helper/util";
import { closePopupAfterTransition } from "@/app/components/popup/usePopupTransition";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";

type LapanganRecord = {
  id: number;
  nama_lapangan: string;
  harga: number;
};

function LapanganDashboard() {
  const [lapangan, setLapangan] = useState<LapanganRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [realtimeError, setRealtimeError] = useState<string | null>(null);
  const [popupMode, setPopupMode] = useState<"create" | "edit" | null>(null);
  const [selectedLapangan, setSelectedLapangan] =
    useState<LapanganRecord | null>(null);
  const [formData, setFormData] = useState<LapanganFormData>({
    nama_lapangan: "",
    harga: "",
  });
  const requestVersion = useRef(0);

  const loadLapangan = useCallback(async (initial = false) => {
    const version = ++requestVersion.current;
    if (initial) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      const data = await getLapangan();
      if (version === requestVersion.current) {
        setLapangan(data as LapanganRecord[]);
        setLoadError(null);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Terjadi kesalahan.";
      if (version === requestVersion.current) {
        setLoadError(message);
        await alertError("Gagal memuat data lapangan", message);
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
    const client = supabase();
    const channel = client
      .channel("dashboard-lapangan-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "lapangan" },
        () => {
          if (active) void loadLapangan();
        },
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
      void loadLapangan(true);
    }, 0);

    return () => {
      active = false;
      requestVersion.current += 1;
      window.clearTimeout(initialLoad);
      void client.removeChannel(channel);
    };
  }, [loadLapangan]);

  function openCreatePopup() {
    setSelectedLapangan(null);
    setFormData({ nama_lapangan: "", harga: "" });
    setPopupMode("create");
  }

  function openEditPopup(item: LapanganRecord) {
    setSelectedLapangan(item);
    setFormData({
      nama_lapangan: item.nama_lapangan,
      harga: String(item.harga),
    });
    setPopupMode("edit");
  }

  function closePopup() {
    if (isSaving) return;
    setPopupMode(null);
    setSelectedLapangan(null);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: name === "harga" ? value.replace(/\D/g, "") : value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!popupMode || isSaving) return;

    const lapanganId = selectedLapangan?.id;
    setIsSaving(true);
    try {
      const input = {
        nama_lapangan: formData.nama_lapangan,
        harga: Number(formData.harga),
      };
      const result =
        popupMode === "create"
          ? await createLapangan(input)
          : lapanganId === undefined
            ? {
                status: false as const,
                error: "Data lapangan tidak ditemukan.",
              }
            : await updateLapangan(lapanganId, input);

      if (result.status === false) {
        const errorMessage =
          "error" in result ? result.error : "Terjadi kesalahan.";
        await alertError(
          "Gagal menyimpan data lapangan",
          errorMessage ?? "Terjadi kesalahan.",
        );
        return;
      }

      const currentMode = popupMode;
      closePopupAfterTransition(() => {
        setPopupMode(null);
        setSelectedLapangan(null);
      });
      await loadLapangan();
      await alertSuccess(
        "Berhasil",
        currentMode === "create"
          ? "Lapangan berhasil ditambahkan."
          : "Data lapangan berhasil diperbarui.",
      );
    } catch (error) {
      await alertError(
        "Gagal menyimpan data lapangan",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: LapanganRecord) {
    const confirmation = await alertConfirm(
      "Hapus lapangan?",
      `Lapangan "${item.nama_lapangan}" akan dihapus.`,
    );
    if (!confirmation.isConfirmed) return;

    try {
      const result = await deleteLapangan(item.id);
      if (!result.status) {
        await alertError("Gagal menghapus lapangan", result.error);
        return;
      }

      setLapangan((current) =>
        current.filter((entry) => entry.id !== item.id),
      );
      await alertSuccess("Berhasil", "Lapangan berhasil dihapus.");
    } catch (error) {
      await alertError(
        "Gagal menghapus lapangan",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    }
  }

  return (
    <div className={cn("flex flex-col gap-[25px]")}>
      <div
        className={cn(
          "flex flex-col gap-[15px] sm:flex-row sm:items-center sm:justify-between",
        )}
      >
        <div>
          <Heading text="Data Lapangan" style={["text-(--color-lime)"]} />
          <Text style={["text-white"]} text="Semua data lapangan." />
        </div>
        <Button icon="/plus-circle.svg" name="Buat" event={openCreatePopup} />
      </div>

      {realtimeError && (
        <Text
          text={`Realtime tidak aktif: ${realtimeError}`}
          style={["text-amber-400"]}
        />
      )}

      {isLoading ? (
        <LoadingIndicator label="Memuat semua data lapangan..." />
      ) : loadError ? (
        <Text text={loadError} style={["text-red-500"]} />
      ) : lapangan.length === 0 ? (
        <Text
          text="Belum ada data lapangan."
          style={["text-(--color-gray)"]}
        />
      ) : (
        <div className={cn("flex flex-col gap-[15px]")}>
          {isRefreshing && (
            <LoadingIndicator label="Memperbarui data lapangan..." />
          )}
          {lapangan.map((item) => (
            <CardDataLapangan
              key={item.id}
              lapangan={item.nama_lapangan}
              harga={item.harga}
              onEdit={() => openEditPopup(item)}
              onDelete={() => handleDelete(item)}
            />
          ))}
        </div>
      )}

      {popupMode && (
        <LapanganPopPup
          mode={popupMode}
          values={formData}
          isSaving={isSaving}
          onChange={handleChange}
          onClose={closePopup}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}

export default LapanganDashboard;
