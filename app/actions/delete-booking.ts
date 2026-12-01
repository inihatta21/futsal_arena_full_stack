"use server";

import { cookies } from "next/headers";
import { createClient as createAuthenticatedClient } from "@/app/supabase/supabase-server";
import { supabaseAdmin } from "@/app/supabase/supabase-client";

export async function deleteBooking(id: number) {
  if (!Number.isSafeInteger(id) || id <= 0) {
    return { status: false as const, error: "ID booking tidak valid." };
  }

  const authenticatedClient = createAuthenticatedClient(await cookies());
  const {
    data: { user },
    error: authError,
  } = await authenticatedClient.auth.getUser();

  if (authError || !user) {
    return {
      status: false as const,
      error: "Sesi tidak valid. Silakan login kembali.",
    };
  }

  if (user.app_metadata?.role !== "admin") {
    return {
      status: false as const,
      error: "Hanya admin yang dapat menghapus data booking.",
    };
  }

  const adminClient = supabaseAdmin();
  const { data: booking, error: lookupError } = await adminClient
    .from("booking")
    .select("id, id_pembayaran")
    .eq("id", id)
    .maybeSingle();

  if (lookupError) {
    console.error("[deleteBooking] Failed to find booking:", lookupError);
    return {
      status: false as const,
      error: "Data booking tidak dapat diperiksa.",
    };
  }

  if (!booking) {
    return { status: false as const, error: "Data booking tidak ditemukan." };
  }

  const { data: deletedBooking, error: deleteError } = await adminClient
    .from("booking")
    .delete()
    .eq("id", booking.id)
    .select("id")
    .maybeSingle();

  if (deleteError) {
    console.error("[deleteBooking] Failed to delete booking:", deleteError);
    return {
      status: false as const,
      error:
        "Booking gagal dihapus. Data pembayaran terkait tetap dipertahankan.",
    };
  }

  if (!deletedBooking) {
    return {
      status: false as const,
      error: "Data booking sudah tidak tersedia untuk dihapus.",
    };
  }

  if (booking.id_pembayaran === null) {
    return { status: true as const };
  }

  const { data: otherBooking, error: referenceError } = await adminClient
    .from("booking")
    .select("id")
    .eq("id_pembayaran", booking.id_pembayaran)
    .neq("id", booking.id)
    .limit(1)
    .maybeSingle();

  if (referenceError) {
    console.error(
      "[deleteBooking] Failed to check other payment references:",
      referenceError,
    );
    return {
      status: false as const,
      bookingDeleted: true as const,
      error:
        "Booking terhapus, tetapi status penggunaan data pembayarannya tidak dapat diperiksa. Pembayaran dipertahankan.",
    };
  }

  if (otherBooking) {
    return {
      status: false as const,
      bookingDeleted: true as const,
      error:
        "Booking terhapus, tetapi data pembayaran masih digunakan booking lain sehingga tidak dihapus.",
    };
  }

  const { error: paymentDeleteError } = await adminClient
    .from("pembayaran")
    .delete()
    .eq("id", booking.id_pembayaran);

  if (paymentDeleteError) {
    console.error(
      "[deleteBooking] Booking deleted but payment deletion failed:",
      paymentDeleteError,
    );
    return {
      status: false as const,
      bookingDeleted: true as const,
      error:
        "Booking terhapus, tetapi data pembayaran terkait gagal dihapus. Periksa relasi dan kebijakan database.",
    };
  }

  return { status: true as const };
}
