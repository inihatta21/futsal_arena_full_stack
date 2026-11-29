"use server";

import { cookies } from "next/headers";
import { createClient as createAuthenticatedClient } from "@/app/supabase/supabase-server";

const BUCKET = "profile-photos";
const SIGNED_URL_EXPIRATION_SECONDS = 7 * 24 * 60 * 60;

type ProfilePhotoUrlResult =
  | { ok: true; url: string | null }
  | { ok: false; error: string };

export async function getProfilePhotoUrl(
  profileUrl: string | null,
): Promise<ProfilePhotoUrlResult> {
  if (!profileUrl) return { ok: true, url: null };
  if (profileUrl.startsWith("/") && !profileUrl.startsWith("//")) {
    return { ok: true, url: profileUrl };
  }

  const client = createAuthenticatedClient(await cookies());
  const {
    data: { user },
    error: authError,
  } = await client.auth.getUser();

  if (authError || !user) {
    const error = authError?.message ?? "No authenticated user found in request.";
    console.error("[getProfilePhotoUrl] Authentication failed:", authError ?? error);
    return { ok: false, error };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) {
    return { ok: false, error: "NEXT_PUBLIC_SUPABASE_URL is not configured." };
  }

  let photoPath: string;
  try {
    const profile = new URL(profileUrl);
    const configuredSupabase = new URL(supabaseUrl);
    const storagePrefix = `/storage/v1/object/public/${BUCKET}/`;

    if (
      profile.origin !== configuredSupabase.origin ||
      !profile.pathname.startsWith(storagePrefix)
    ) {
      return {
        ok: false,
        error: "Profile photo URL does not belong to the configured storage bucket.",
      };
    }

    photoPath = decodeURIComponent(profile.pathname.slice(storagePrefix.length));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[getProfilePhotoUrl] Invalid profile photo URL:", message);
    return { ok: false, error: message };
  }

  if (!photoPath.startsWith(`${user.id}/`)) {
    return {
      ok: false,
      error: "Profile photo path does not belong to the authenticated user.",
    };
  }

  const { data, error } = await client.storage
    .from(BUCKET)
    .createSignedUrl(photoPath, SIGNED_URL_EXPIRATION_SECONDS);

  if (error) {
    console.error("[getProfilePhotoUrl] Failed to create signed URL:", error);
    return { ok: false, error: error.message };
  }

  return { ok: true, url: data.signedUrl };
}
