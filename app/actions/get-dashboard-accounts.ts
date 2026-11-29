"use server";

import { cookies } from "next/headers";
import { createClient as createAuthenticatedClient } from "@/app/supabase/supabase-server";
import { supabaseAdmin } from "@/app/supabase/supabase-client";

const BUCKET = "profile-photos";
const SIGNED_URL_EXPIRATION_SECONDS = 7 * 24 * 60 * 60;
const DELETED_ACCOUNT_NAME = "Akun dihapus";

type DashboardAccount = {
  id: number;
  user: string | null;
  first_name: string;
  last_name: string;
  email: string;
  profile: string | null;
};

function getStoragePhotoPath(profileUrl: string, userId: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) throw new Error("NEXT_PUBLIC_SUPABASE_URL is not configured.");

  const profile = new URL(profileUrl);
  const configuredSupabase = new URL(supabaseUrl);
  const storagePrefix = `/storage/v1/object/public/${BUCKET}/`;

  if (
    profile.origin !== configuredSupabase.origin ||
    !profile.pathname.startsWith(storagePrefix)
  ) {
    throw new Error("Profile photo URL does not belong to the configured storage bucket.");
  }

  const photoPath = decodeURIComponent(profile.pathname.slice(storagePrefix.length));
  if (!photoPath.startsWith(`${userId}/`)) {
    throw new Error("Profile photo path does not match the account owner.");
  }

  return photoPath;
}

export async function getDashboardAccounts() {
  const authenticatedClient = createAuthenticatedClient(await cookies());
  const {
    data: { user },
    error: authError,
  } = await authenticatedClient.auth.getUser();

  if (authError || !user) {
    return { status: false as const, error: "Sesi tidak valid. Silakan login kembali." };
  }

  if (user.app_metadata?.role !== "admin") {
    return { status: false as const, error: "Akses hanya untuk admin." };
  }

  const adminClient = supabaseAdmin();
  const { data, error } = await adminClient
    .from("users")
    .select("id, user, first_name, last_name, email, profile")
    .neq("first_name", DELETED_ACCOUNT_NAME);

  if (error) {
    console.error("[getDashboardAccounts] Failed to load accounts:", error);
    return { status: false as const, error: "Data akun tidak dapat dimuat." };
  }

  const accounts: DashboardAccount[] = await Promise.all(
    data.map(async (account) => {
      if (!account.profile || !account.user) return account;

      try {
        const photoPath = getStoragePhotoPath(account.profile, account.user);
        const { data: signedPhoto, error: signedUrlError } = await adminClient.storage
          .from(BUCKET)
          .createSignedUrl(photoPath, SIGNED_URL_EXPIRATION_SECONDS);

        if (signedUrlError) throw signedUrlError;
        return { ...account, profile: signedPhoto.signedUrl };
      } catch (photoError) {
        console.error(
          `[getDashboardAccounts] Failed to load profile photo for account ${account.id}:`,
          photoError,
        );
        return { ...account, profile: null };
      }
    }),
  );

  return { status: true as const, users: accounts };
}
