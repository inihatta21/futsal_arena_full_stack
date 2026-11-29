import { supabase } from "@/app/supabase/supabase-client";
import type { PembayaranRecord } from "./get-pembayaran";

export async function getOwnerPembayaran(): Promise<PembayaranRecord[]> {
  const client = supabase();

  async function requestPayments(accessToken: string) {
    const response = await fetch("/api/owner/payments", {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    const result: unknown = await response.json();

    if (!response.ok) {
      const message =
        typeof result === "object" &&
        result !== null &&
        "error" in result &&
        typeof result.error === "string"
          ? result.error
          : "Data pembayaran tidak dapat dimuat.";
      throw Object.assign(new Error(message), { status: response.status });
    }

    if (!Array.isArray(result)) {
      throw new Error("Format data pembayaran tidak valid.");
    }

    return result as PembayaranRecord[];
  }

  const { data, error: sessionError } = await client.auth.getSession();
  if (sessionError) throw new Error(sessionError.message);
  let accessToken = data.session?.access_token;

  if (!accessToken) {
    const { data: refreshed, error } = await client.auth.refreshSession();
    if (error) throw new Error(error.message);
    accessToken = refreshed.session?.access_token;
  }

  if (!accessToken) {
    throw new Error("Sesi owner tidak ditemukan. Silakan login kembali.");
  }

  try {
    return await requestPayments(accessToken);
  } catch (error) {
    if (
      !(error instanceof Error) ||
      !("status" in error) ||
      error.status !== 401
    ) {
      throw error;
    }

    const { data: refreshed, error: refreshError } =
      await client.auth.refreshSession();
    if (refreshError) {
      throw new Error(
        `Sesi owner kedaluwarsa. Silakan login kembali. (${refreshError.message})`,
      );
    }

    const refreshedToken = refreshed.session?.access_token;
    if (!refreshedToken) {
      throw new Error("Sesi owner kedaluwarsa. Silakan login kembali.");
    }

    return requestPayments(refreshedToken);
  }
}
