"use client";

import { Button } from "@/app/components/buttons/Button";
import { Heading } from "@/app/components/headings/Heading";
import { Text } from "@/app/components/headings/Text";
import { Input } from "@/app/components/inputs/Input";
import { cn } from "@/app/helper/util";
import Image from "next/image";
import React, { useRef, useState } from "react";
import AvatarCropPopup from "@/app/components/popup/AvatarCropPopup";
import { uploadProfilePhoto } from "@/app/actions/update-profile-photo";
import { alertError, alertSuccess } from "@/app/components/alert/alert";
import EditIcon from "@/app/assets/edit.svg";
import { profilePhotoFileValidation } from "@/app/validation/schema-validation";
import { closePopupAfterTransition } from "@/app/components/popup/usePopupTransition";

export function ProfileUserDetail({
  profile = "",
  email = "",
  first_name,
  last_name,
  authUid,
  onPhotoUpdated,
}: {
  profile?: string;
  email?: string;
  first_name: string;
  last_name: string;
  /** Supabase Auth UID, needed to upload the photo */
  authUid?: string;
  /** Called with the new public URL after a successful upload */
  onPhotoUpdated?: (url: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function handleEditClick() {
    fileInputRef.current?.click();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // ── Validasi file dengan Zod sebelum membuka cropper ─────────
    const result = profilePhotoFileValidation.safeParse({
      type: file.type,
      size: file.size,
    });

    if (!result.success) {
      // Tampilkan pesan error pertama dari Zod ke user
      // Zod v4: gunakan .issues (bukan .errors) untuk daftar masalah validasi
      const firstError = result.error.issues[0]?.message ?? "File tidak valid.";
      void alertError("File tidak valid", firstError);
      e.target.value = "";
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setRawImageSrc(objectUrl);

    // Reset agar file yang sama bisa dipilih ulang jika diperlukan
    e.target.value = "";
  }

  async function handleCropSave(blob: Blob) {
    if (!authUid) {
      void alertError(
        "Sesi tidak ditemukan",
        "Silakan login kembali sebelum mengunggah foto.",
      );
      return;
    }

    setIsSaving(true);
    try {
      const buffer = await blob.arrayBuffer();
      const result = await uploadProfilePhoto(
        buffer,
        blob.type || "image/jpeg",
      );

      if (!result.ok) {
        console.error("[ProfileUserDetail] Profile photo upload failed:", {
          message: result.message,
          detail: result.detail,
        });
        void alertError("Gagal mengunggah", result.message);
        return;
      }

      const { url } = result;
      onPhotoUpdated?.(url);
      closePopupAfterTransition(() => setRawImageSrc(null));
      await alertSuccess("Berhasil", "Foto profil berhasil diperbarui.");
    } catch (err) {
      console.error("[ProfileUserDetail] upload failed:", err);
      void alertError(
        "Gagal mengunggah",
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleCropClose() {
    if (isSaving) return;
    setRawImageSrc(null);
  }

  const displaySrc = profile || "/user.png";

  return (
    <>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
        aria-label="Pilih foto profil"
      />

      <div className={cn("flex items-center gap-[15px]")}>
        {/* Avatar + edit button */}
        <div className={cn("relative shrink-0")}>
          <Image
            src={displaySrc}
            width={118}
            height={118}
            alt="foto profil"
            className={cn(
              "h-[118px] w-[118px] rounded-full object-cover",
              "border-3 border-(--color-lime)",
            )}
            unoptimized={displaySrc.startsWith("https://")}
          />
          {/* Edit overlay button */}
          {authUid && (
            <button
              type="button"
              onClick={handleEditClick}
              disabled={isSaving}
              aria-label="Edit foto profil"
              className={cn(
                "absolute bottom-0 right-0",
                "flex h-[32px] w-[32px] items-center justify-center",
                "rounded-full bg-(--color-lime)",
                "border-2 border-white",
                "cursor-pointer disabled:cursor-not-allowed disabled:opacity-60",
                "shadow-md transition-transform hover:scale-105",
              )}
            >
              <Image src={EditIcon} alt="" width={16} height={16} />
            </button>
          )}
        </div>

        {/* Name + email */}
        <div>
          <Heading
            text={`${first_name} ${last_name}`}
            style={["text-(--color-lime)", "capitalize"]}
          />
          <Text text={email} style={["text-(--color-white)"]} />
          {authUid && (
            <button
              type="button"
              onClick={handleEditClick}
              disabled={isSaving}
              className={cn(
                "mt-[6px] text-[11px] underline",
                "text-(--color-lime) opacity-80 hover:opacity-100",
                "cursor-pointer disabled:cursor-not-allowed",
              )}
            >
              {isSaving ? "Menyimpan..." : "Ganti foto profil"}
            </button>
          )}
        </div>
      </div>

      {/* Crop popup */}
      {rawImageSrc && (
        <AvatarCropPopup
          imageSrc={rawImageSrc}
          onSave={handleCropSave}
          onClose={handleCropClose}
          isSaving={isSaving}
        />
      )}
    </>
  );
}


export function ProfileUpdateForm({
  submit,
  change,
  values,
  isSaving,
}: {
  submit: React.FormEventHandler<HTMLFormElement>;
  change: React.ChangeEventHandler<HTMLInputElement>;
  values: { first_name: string; last_name: string };
  isSaving: boolean;
}) {
  return (
    <form
      className={cn("flex flex-col gap-[12px]")}
      method="POST"
      onSubmit={submit}
    >
      <Input
        change={change}
        placeholder="Masukkan nama depan"
        name="first_name"
        type="text"
        label="Nama Depan"
        subLabel="Perbarui nama depan anda"
        value={values.first_name}
        required
      />
      <Input
        change={change}
        placeholder="Masukkan nama belakang"
        name="last_name"
        type="text"
        label="Nama Belakang"
        subLabel="Perbarui nama belakang anda"
        value={values.last_name}
        required
      />
      <div>
        <Button
          type="submit"
          name={isSaving ? "Menyimpan..." : "Simpan"}
          disabled={isSaving}
        />
      </div>
    </form>
  );
}
