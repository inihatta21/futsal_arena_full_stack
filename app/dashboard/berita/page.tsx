"use client";

import {
  createBerita,
  deleteBerita,
  getBerita,
  updateBerita,
} from "@/app/actions/get-berita";
import { alertConfirm, alertError, alertSuccess } from "@/app/components/alert/alert";
import { Button } from "@/app/components/buttons/Button";
import { CardDataBerita } from "@/app/components/cards/CardDataBerita";
import { LoadingIndicator } from "@/app/components/feedback/LoadingIndicator";
import { Heading } from "@/app/components/headings/Heading";
import { Text } from "@/app/components/headings/Text";
import NewsPopPup, {
  type NewsFormData,
} from "@/app/components/popup/NewsPopPup";
import { supabase } from "@/app/supabase/supabase-client";
import { cn } from "@/app/helper/util";
import { closePopupAfterTransition } from "@/app/components/popup/usePopupTransition";
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";

type NewsRecord = {
  id: number;
  judul: string;
  informasi: string;
};

function BeritaDashboard() {
  const [news, setNews] = useState<NewsRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [realtimeError, setRealtimeError] = useState<string | null>(null);
  const [popupMode, setPopupMode] = useState<"create" | "edit" | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsRecord | null>(null);
  const [formData, setFormData] = useState<NewsFormData>({
    judul: "",
    informasi: "",
  });
  const requestVersion = useRef(0);

  const loadNews = useCallback(async (initial = false) => {
    const version = ++requestVersion.current;
    if (initial) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      const data = await getBerita();
      if (version === requestVersion.current) {
        setNews(data as NewsRecord[]);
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
      .channel("dashboard-news-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "berita" },
        () => {
          if (active) void loadNews();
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
      void loadNews(true);
    }, 0);

    return () => {
      active = false;
      requestVersion.current += 1;
      window.clearTimeout(initialLoad);
      void client.removeChannel(channel);
    };
  }, [loadNews]);

  function openCreatePopup() {
    setSelectedNews(null);
    setFormData({ judul: "", informasi: "" });
    setPopupMode("create");
  }

  function openEditPopup(item: NewsRecord) {
    setSelectedNews(item);
    setFormData({ judul: item.judul, informasi: item.informasi });
    setPopupMode("edit");
  }

  function closePopup() {
    if (isSaving) return;
    setPopupMode(null);
    setSelectedNews(null);
  }

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!popupMode || isSaving) return;
    if (popupMode === "edit" && !selectedNews) return;

    const newsId = selectedNews?.id;
    setIsSaving(true);
    try {
      const result =
        popupMode === "create"
          ? await createBerita(formData)
          : newsId === undefined
            ? {
                status: false as const,
                error: "Data berita tidak ditemukan.",
              }
            : await updateBerita(newsId, formData);

      if (!result.status) {
        await alertError("Gagal menyimpan berita", result.error);
        return;
      }

      closePopupAfterTransition(() => {
        setPopupMode(null);
        setSelectedNews(null);
      });
      await loadNews();
      await alertSuccess(
        "Berhasil",
        popupMode === "create"
          ? "Berita berhasil dibuat."
          : "Berita berhasil diperbarui.",
      );
    } catch (error) {
      await alertError(
        "Gagal menyimpan berita",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: NewsRecord) {
    const confirmation = await alertConfirm(
      "Hapus berita?",
      `Berita "${item.judul}" akan dihapus permanen.`,
    );
    if (!confirmation.isConfirmed) return;

    try {
      const result = await deleteBerita(item.id);
      if (!result.status) {
        await alertError("Gagal menghapus berita", result.error);
        return;
      }

      setNews((current) => current.filter((entry) => entry.id !== item.id));
      await alertSuccess("Berhasil", "Berita berhasil dihapus.");
    } catch (error) {
      await alertError(
        "Gagal menghapus berita",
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
          <Heading text="Data Berita" style={["text-(--color-lime)"]} />
          <Text style={["text-white"]} text="Semua data berita." />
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
        <LoadingIndicator label="Memuat semua berita..." />
      ) : loadError ? (
        <Text text={loadError} style={["text-red-500"]} />
      ) : news.length === 0 ? (
        <Text
          text="Belum ada data berita."
          style={["text-(--color-gray)"]}
        />
      ) : (
        <div className={cn("flex flex-col gap-[15px]")}>
          {isRefreshing && <LoadingIndicator label="Memperbarui berita..." />}
          {news.map((item) => (
            <CardDataBerita
              key={item.id}
              judul={item.judul}
              informasi={item.informasi}
              device="other"
              onEdit={() => openEditPopup(item)}
              onDelete={() => handleDelete(item)}
            />
          ))}
        </div>
      )}

      {popupMode && (
        <NewsPopPup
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

export default BeritaDashboard;
