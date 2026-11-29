"use server";

import { cookies } from "next/headers";
import { createClient as createAuthenticatedClient } from "@/app/supabase/supabase-server";
import { supabaseAdmin } from "@/app/supabase/supabase-client";
import { uploadProfilePhotoValidation } from "@/app/validation/schema-validation";
import { ZodError } from "zod";

const BUCKET = "profile-photos";

type UploadResult =
  | { ok: true; url: string }
  | { ok: false; message: string; detail: string };

/**
 * Memvalidasi payload dengan Zod, lalu mengunggah foto yang sudah di-crop ke
 * Supabase Storage dan menyimpan URL publiknya ke tabel users.
 *
 * Konvensi path di storage: <authUid>/<filename>
 * Database hanya menyimpan URL publik (bukan raw binary) agar ringan.
 *
 * Return value selalu berupa objek — tidak pernah throw — agar error detail
 * bisa diteruskan ke client untuk di-console.log di browser.
 */
export async function uploadProfilePhoto(
  blobData: ArrayBuffer,
  mimeType: string,
): Promise<UploadResult> {
  const client = createAuthenticatedClient(await cookies());
  const {
    data: { user },
    error: authError,
  } = await client.auth.getUser();

  if (authError || !user) {
    const detail = authError?.message ?? "No authenticated user found in request.";
    console.error("[uploadProfilePhoto] Authentication failed:", authError ?? detail);
    return {
      ok: false,
      message: "Sesi pengguna tidak valid. Silakan login kembali.",
      detail,
    };
  }

  const authUid = user.id;
  // ── 1. Validasi input dengan Zod ─────────────────────────────
  try {
    uploadProfilePhotoValidation.parse({
      authUid,
      mimeType,
      byteLength: blobData.byteLength,
    });
  } catch (err) {
    if (err instanceof ZodError) {
      const firstMessage = err.issues[0]?.message ?? "Data foto tidak valid.";
      const detail = JSON.stringify(err.issues, null, 2);
      // Log di server (terminal next dev)
      console.error("[uploadProfilePhoto] Zod validation failed:", err.issues);
      return { ok: false, message: firstMessage, detail };
    }
    const detail = err instanceof Error ? err.message : String(err);
    console.error("[uploadProfilePhoto] Unexpected validation error:", err);
    return { ok: false, message: "Validasi gagal.", detail };
  }

  // ── 2. Upload ke Supabase Storage ────────────────────────────
  const fileName = `avatar_${Date.now()}.jpg`;
  const storagePath = `${authUid}/${fileName}`;
  const uint8 = new Uint8Array(blobData);

  const { error: uploadError } = await client.storage
    .from(BUCKET)
    .upload(storagePath, uint8, {
      contentType: mimeType,
      upsert: true,
    });

  if (uploadError) {
    // Log di server (terminal next dev)
    console.error("[uploadProfilePhoto] Storage upload error:", uploadError);
    // Kirim detail lengkap ke client agar bisa di-log di browser console
    const detail = JSON.stringify(
      {
        name: uploadError.name,
        message: uploadError.message,
        status: uploadError.status ?? null,
        statusCode: uploadError.statusCode ?? null,
      },
      null,
      2,
    );
    return {
      ok: false,
      message: "Gagal mengunggah foto ke storage.",
      detail,
    };
  }

  // ── 3. Buat URL bertanda tangan agar bisa dibaca dengan SELECT terautentikasi
  const { data: publicData } = client.storage
    .from(BUCKET)
    .getPublicUrl(storagePath);

  const publicUrl = publicData.publicUrl;
  const { data: signedData, error: signedUrlError } = await client.storage
    .from(BUCKET)
    .createSignedUrl(storagePath, 7 * 24 * 60 * 60);

  if (signedUrlError) {
    console.error("[uploadProfilePhoto] Signed URL error:", signedUrlError);
    return {
      ok: false,
      message: "Foto diunggah tetapi tidak dapat ditampilkan.",
      detail: signedUrlError.message,
    };
  }

  // ── 4. Simpan URL ke database (bukan file-nya) ────────────────
  const admin = supabaseAdmin();
  const { error: dbError } = await admin
    .from("users")
    .update({ profile: publicUrl })
    .eq("user", authUid);

  if (dbError) {
    console.error("[uploadProfilePhoto] DB update error:", dbError);
    const detail = `code: ${dbError.code} | message: ${dbError.message} | hint: ${dbError.hint ?? "-"}`;
    return {
      ok: false,
      message: "Foto diunggah tetapi gagal disimpan ke database.",
      detail,
    };
  }

  return { ok: true, url: signedData.signedUrl };
}
