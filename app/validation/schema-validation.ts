import { z } from "zod";

// ─── Update profil nama ─────────────────────────────────────
export const updateUserValidation = z.object({
  first_name: z.string().min(1, "Nama depan tidak boleh kosong."),
  last_name: z.string(),
});

// ─── Upload foto profil ─────────────────────────────────────

/** MIME type yang diizinkan untuk foto profil */
// Zod v4: z.enum() menerima array biasa (bukan as const tuple)
export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as [
  "image/jpeg",
  "image/png",
  "image/webp",
];

/** Ukuran file maksimum: 5 MB dalam byte */
export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;

/**
 * Schema untuk memvalidasi file foto profil di sisi klien (File object).
 * Memeriksa tipe MIME dan ukuran file sebelum membuka cropper.
 *
 * Zod v4: gunakan `error` (bukan `errorMap`) untuk pesan kustom pada z.enum().
 */
export const profilePhotoFileValidation = z.object({
  type: z.enum(ALLOWED_PHOTO_TYPES, {
    error: "Format foto tidak didukung. Gunakan JPEG, PNG, atau WebP.",
  }),
  size: z
    .number()
    .max(
      MAX_PHOTO_SIZE_BYTES,
      `Ukuran file terlalu besar. Maksimal ${MAX_PHOTO_SIZE_BYTES / (1024 * 1024)} MB.`,
    ),
});

/**
 * Schema untuk memvalidasi payload yang dikirim ke server action uploadProfilePhoto.
 * Memeriksa bahwa auth UID dan tipe MIME valid sebelum menyentuh storage.
 *
 * Zod v4: gunakan `error` (bukan `errorMap`) untuk pesan kustom pada z.enum().
 */
export const uploadProfilePhotoValidation = z.object({
  authUid: z.string().uuid("Auth UID harus berupa UUID yang valid."),
  mimeType: z.enum(ALLOWED_PHOTO_TYPES, {
    error: "Tipe MIME foto tidak diizinkan.",
  }),
  byteLength: z
    .number()
    .int()
    .positive("Ukuran data tidak boleh nol.")
    .max(MAX_PHOTO_SIZE_BYTES, "Data foto melebihi batas 5 MB."),
});

// Tipe yang di-infer dari schema (berguna untuk type safety)
export type ProfilePhotoFileInput = z.infer<typeof profilePhotoFileValidation>;
export type UploadProfilePhotoInput = z.infer<typeof uploadProfilePhotoValidation>;
