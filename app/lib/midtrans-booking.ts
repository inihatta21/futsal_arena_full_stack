import crypto from "crypto";
import { supabaseAdmin } from "@/app/supabase/supabase-client";

export type MidtransStatusResponse = {
  order_id?: string;
  status_code?: string;
  gross_amount?: string;
  signature_key?: string;
  transaction_status?: string;
  fraud_status?: string;
  payment_type?: string;
  custom_field1?: string;
};

type BookingCustomField = {
  u: number;
  t: string;
  j: number;
  w: number;
  l: number;
  b: number;
};

export class MidtransApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "MidtransApiError";
    this.status = status;
  }
}

function getMidtransServerKey(): string {
  const serverKey = (
    process.env.NEXT_PUBLIC_MIDTRANS_SERVER_KEY ??
    process.env.MIDTRANS_SERVER_KEY ??
    ""
  ).trim();

  if (!serverKey) {
    throw new Error("NEXT_PUBLIC_MIDTRANS_SERVER_KEY belum dikonfigurasi.");
  }
  if (!serverKey.includes("-server-")) {
    throw new Error(
      "Server Key Midtrans tidak valid: pastikan menggunakan Server Key (-server-), bukan Client Key.",
    );
  }

  return serverKey;
}

export function verifyMidtransSignature(payload: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  const serverKey = getMidtransServerKey();
  const expected = crypto
    .createHash("sha512")
    .update(
      `${payload.orderId}${payload.statusCode}${payload.grossAmount}${serverKey}`,
    )
    .digest("hex");

  return payload.signatureKey === expected;
}

export async function getConfirmedBookingByOrderId(
  orderId: string,
): Promise<{ confirmed: boolean; paymentType?: string }> {
  const admin = supabaseAdmin();
  const { data: existingPayment } = await admin
    .from("pembayaran")
    .select("id, metode_pembayaran")
    .eq("order_id", orderId)
    .maybeSingle();

  if (!existingPayment) {
    return { confirmed: false };
  }

  const { data: existingBooking } = await admin
    .from("booking")
    .select("id")
    .eq("id_pembayaran", existingPayment.id)
    .maybeSingle();

  return {
    confirmed: Boolean(existingBooking),
    paymentType: existingPayment.metode_pembayaran ?? undefined,
  };
}

export async function fetchMidtransTransactionStatus(
  orderId: string,
): Promise<MidtransStatusResponse> {
  const serverKey = getMidtransServerKey();
  const baseUrl = serverKey.startsWith("SB-")
    ? "https://api.sandbox.midtrans.com"
    : "https://api.midtrans.com";
  const authHeader = Buffer.from(`${serverKey}:`).toString("base64");

  const targetUrl = `${baseUrl}/v2/${encodeURIComponent(orderId)}/status`;
  const response = await fetch(targetUrl, {
    method: "GET",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "User-Agent": "midtransclient-nodejs/1.4.3",
      Authorization: `Basic ${authHeader}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error(
      `Midtrans status API error (${response.status}) | url=${targetUrl} | keyPrefix=${serverKey.slice(0, 10)}:`,
      errorBody,
    );
    throw new MidtransApiError(
      response.status,
      `Midtrans status API returned ${response.status}: ${errorBody}`,
    );
  }

  return (await response.json()) as MidtransStatusResponse;
}

export async function syncMidtransTransaction(
  payload: MidtransStatusResponse,
): Promise<{
  bookingStatus: "CONFIRMED" | "PENDING" | "CANCELLED";
  alreadyProcessed: boolean;
}> {
  const orderId = payload.order_id;
  if (!orderId) {
    throw new Error("order_id tidak ditemukan pada payload Midtrans.");
  }

  const admin = supabaseAdmin();

  // Idempotency check: if pembayaran + booking already exist, return CONFIRMED
  const { data: existingPayment } = await admin
    .from("pembayaran")
    .select("id")
    .eq("order_id", orderId)
    .maybeSingle();

  if (existingPayment) {
    const { data: existingBooking } = await admin
      .from("booking")
      .select("id")
      .eq("id_pembayaran", existingPayment.id)
      .maybeSingle();

    if (existingBooking) {
      return { bookingStatus: "CONFIRMED", alreadyProcessed: true };
    }
  }

  const txStatus = payload.transaction_status ?? "";
  const fraudStatus = payload.fraud_status ?? "";

  if (["cancel", "deny", "expire", "failure"].includes(txStatus)) {
    return { bookingStatus: "CANCELLED", alreadyProcessed: false };
  }

  const isSuccess =
    txStatus === "settlement" ||
    (txStatus === "capture" && fraudStatus === "accept");

  if (!isSuccess) {
    return { bookingStatus: "PENDING", alreadyProcessed: false };
  }

  if (!payload.custom_field1) {
    throw new Error("Metadata booking (custom_field1) tidak ditemukan.");
  }

  const bookingMeta = JSON.parse(payload.custom_field1) as BookingCustomField;

  let paymentId = existingPayment?.id;
  if (!paymentId) {
    const { data: insertedPayment, error: payError } = await admin
      .from("pembayaran")
      .insert({
        total_bayar: bookingMeta.b,
        metode_pembayaran: payload.payment_type ?? "Midtrans",
        order_id: orderId,
        user: bookingMeta.u,
      })
      .select("id")
      .single();

    if (payError || !insertedPayment) {
      throw new Error(
        `Gagal menyimpan pembayaran: ${payError?.message ?? "Unknown error"}`,
      );
    }
    paymentId = insertedPayment.id;
  }

  const { error: bookingError } = await admin.from("booking").insert({
    tanggal: bookingMeta.t,
    jam: bookingMeta.j,
    waktu: bookingMeta.w,
    lapangan: bookingMeta.l,
    id_pembayaran: paymentId,
    user: bookingMeta.u,
  });

  if (bookingError) {
    throw new Error(`Gagal menyimpan booking: ${bookingError.message}`);
  }

  return { bookingStatus: "CONFIRMED", alreadyProcessed: false };
}
