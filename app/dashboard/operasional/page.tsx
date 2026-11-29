"use client";

import {
  createOperasional,
  getLapangan,
  getOperasional,
  updateOperasional,
  type OperasionalInput,
  type OperasionalRecord,
  type OperasionalUpdateInput,
} from "@/app/actions/get-booking";
import { alertError, alertSuccess } from "@/app/components/alert/alert";
import { Button } from "@/app/components/buttons/Button";
import { CardDataOperasional } from "@/app/components/cards/CardDataOperasional";
import { LoadingIndicator } from "@/app/components/feedback/LoadingIndicator";
import { Heading } from "@/app/components/headings/Heading";
import { Text } from "@/app/components/headings/Text";
import OperasionalPopPup, {
  type OperasionalFormData,
} from "@/app/components/popup/OperasionalPopPup";
import { cn } from "@/app/helper/util";
import { closePopupAfterTransition } from "@/app/components/popup/usePopupTransition";
import { supabase } from "@/app/supabase/supabase-client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";

type LapanganOption = {
  id: number;
  nama_lapangan: string;
};

const emptyForm: OperasionalFormData = {
  lapangan: "",
  startTime: "",
  endTime: "",
  status: "enabled",
};

function getTimeParts(waktu: string) {
  const [startTime, endTime] = waktu.match(/(?:[01]?\d|2[0-3])[:.][0-5]\d/g) ?? [];
  const normalize = (time: string | undefined) => {
    if (!time) return "";
    const [hour, minute] = time.split(/[:.]/);
    return `${hour.padStart(2, "0")}:${minute}`;
  };

  return {
    startTime: normalize(startTime),
    endTime: normalize(endTime),
  };
}

function getOperasionalFormData(item: OperasionalRecord): OperasionalFormData {
  return {
    lapangan: String(item.lapangan),
    ...getTimeParts(item.waktu),
    status: item.status,
  };
}

function getLapanganName(item: OperasionalRecord) {
  const relation = item.lapangan_data;
  return Array.isArray(relation)
    ? relation[0]?.nama_lapangan
    : relation?.nama_lapangan;
}

function OperasionalDashboard() {
  const [operasional, setOperasional] = useState<OperasionalRecord[]>([]);
  const [lapanganOptions, setLapanganOptions] = useState<LapanganOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [realtimeError, setRealtimeError] = useState<string | null>(null);
  const [popupMode, setPopupMode] = useState<"create" | "edit" | null>(null);
  const [selectedOperasional, setSelectedOperasional] =
    useState<OperasionalRecord | null>(null);
  const [formData, setFormData] = useState<OperasionalFormData>(emptyForm);
  const requestVersion = useRef(0);

  const loadData = useCallback(async (initial = false) => {
    const version = ++requestVersion.current;
    if (initial) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      const [operasionalData, lapanganData] = await Promise.all([
        getOperasional(),
        getLapangan(),
      ]);
      if (!Array.isArray(operasionalData) || !Array.isArray(lapanganData)) {
        throw new Error("Data operasional atau lapangan tidak berhasil dimuat.");
      }

      if (version === requestVersion.current) {
        setOperasional(operasionalData);
        setLapanganOptions(
          lapanganData.map((item) => ({
            id: item.id,
            nama_lapangan: item.nama_lapangan,
          })),
        );
        setLoadError(null);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Terjadi kesalahan.";
      if (version === requestVersion.current) {
        setLoadError(message);
        await alertError("Gagal memuat data operasional", message);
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
      if (active) void loadData();
    };
    const client = supabase();
    const channel = client
      .channel("dashboard-operasional-realtime")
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
            error?.message ?? "Koneksi realtime Supabase tidak tersedia.",
          );
        }
      });

    const initialLoad = window.setTimeout(() => {
      void loadData(true);
    }, 0);

    return () => {
      active = false;
      requestVersion.current += 1;
      window.clearTimeout(initialLoad);
      void client.removeChannel(channel);
    };
  }, [loadData]);

  function openCreatePopup() {
    setSelectedOperasional(null);
    setFormData(emptyForm);
    setPopupMode("create");
  }

  function openEditPopup(item: OperasionalRecord) {
    setSelectedOperasional(item);
    setFormData(getOperasionalFormData(item));
    setPopupMode("edit");
  }

  function closePopup() {
    if (isSaving) return;
    setPopupMode(null);
    setSelectedOperasional(null);
  }

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!popupMode || isSaving) return;

    const selectedId = selectedOperasional?.id;
    const input: OperasionalInput = {
      waktu: `${formData.startTime} - ${formData.endTime}`,
      status: formData.status,
      lapangan: Number(formData.lapangan),
    };
    const changes: OperasionalUpdateInput = {};

    if (popupMode === "edit" && selectedOperasional) {
      const originalForm = getOperasionalFormData(selectedOperasional);
      if (
        formData.startTime !== originalForm.startTime ||
        formData.endTime !== originalForm.endTime
      ) {
        changes.waktu = input.waktu;
      }
      if (formData.status !== selectedOperasional.status) {
        changes.status = formData.status;
      }
      if (Number(formData.lapangan) !== selectedOperasional.lapangan) {
        changes.lapangan = Number(formData.lapangan);
      }
    }

    if (popupMode === "edit" && Object.keys(changes).length === 0) {
      closePopupAfterTransition(() => {
        setPopupMode(null);
        setSelectedOperasional(null);
      });
      await alertSuccess("Tidak ada perubahan", "Data operasional tetap sama.");
      return;
    }

    setIsSaving(true);
    try {
      const result =
        popupMode === "create"
          ? await createOperasional(input)
          : selectedId === undefined
            ? {
                status: false as const,
                error: "Data operasional tidak ditemukan.",
              }
            : await updateOperasional(selectedId, changes);

      if (result.status === false) {
        const errorMessage =
          ("error" in result ? result.error : undefined) ??
          "Terjadi kesalahan.";
        await alertError("Gagal menyimpan operasional", errorMessage);
        return;
      }

      const currentMode = popupMode;
      closePopupAfterTransition(() => {
        setPopupMode(null);
        setSelectedOperasional(null);
      });
      await loadData();
      await alertSuccess(
        "Berhasil",
        currentMode === "create"
          ? "Operasional berhasil ditambahkan."
          : "Operasional berhasil diperbarui.",
      );
    } catch (error) {
      await alertError(
        "Gagal menyimpan operasional",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    } finally {
      setIsSaving(false);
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
          <Heading text="Data Operasional" style={["text-(--color-lime)"]} />
          <Text style={["text-white"]} text="Jadwal operasional setiap lapangan." />
        </div>
        <Button
          icon="/plus-circle.svg"
          name="Buat"
          event={openCreatePopup}
        />
      </div>

      {realtimeError && (
        <Text
          text={`Realtime tidak aktif: ${realtimeError}`}
          style={["text-amber-400"]}
        />
      )}

      {isLoading ? (
        <LoadingIndicator label="Memuat semua data operasional..." />
      ) : loadError ? (
        <Text text={loadError} style={["text-red-500"]} />
      ) : operasional.length === 0 ? (
        <Text
          text="Belum ada data operasional."
          style={["text-(--color-gray)"]}
        />
      ) : (
        <div className={cn("flex flex-col gap-[15px]")}>
          {isRefreshing && (
            <LoadingIndicator label="Memperbarui data operasional..." />
          )}
          {operasional.map((item) => (
            <CardDataOperasional
              key={item.id}
              waktu={item.waktu}
              lapangan={getLapanganName(item) ?? "Lapangan"}
              status={item.status}
              onEdit={() => openEditPopup(item)}
            />
          ))}
        </div>
      )}

      {popupMode && (
        <OperasionalPopPup
          mode={popupMode}
          values={formData}
          lapanganOptions={lapanganOptions}
          isSaving={isSaving}
          onChange={handleChange}
          onClose={closePopup}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}

export default OperasionalDashboard;
