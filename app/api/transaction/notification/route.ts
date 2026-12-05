import crypto from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/app/supabase/supabase-client";
import { getMidtransServerKey } from "@/app/lib/midtrans-config";

type MidtransNotificationBody = {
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

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as MidtransNotificationBody;
    const {
      order_id: orderId,
      status_code: statusCode,
      gross_amount: grossAmount,
      signature_key: signatureKey,
      transaction_status: transactionStatus,
      fraud_status: fraudStatus,
      payment_type: paymentType,
      custom_field1: customField1,
    } = body;

    if (!orderId || !statusCode || !grossAmount || !signatureKey) {
      return NextResponse.json(
        { error: "Payload notifikasi tidak lengkap." },
        { status: 400 },
      );
    }

    const serverKey = getMidtransServerKey();
    const expectedSignature = crypto
      .createHash("sha512")
      .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
      .digest("hex");

    if (signatureKey !== expectedSignature) {
      return NextResponse.json(
        { error: "Signature tidak valid." },
        { status: 403 },
      );
    }

    const isSuccess =
      transactionStatus === "settlement" ||
      (transactionStatus === "capture" && fraudStatus !== "challenge");

    if (!isSuccess) {
      return NextResponse.json({ received: true }, { status: 200 });
    }

    if (!customField1) {
      return NextResponse.json({ received: true }, { status: 200 });
    }

    const bookingMeta = JSON.parse(customField1) as BookingCustomField;
    const admin = supabaseAdmin();

    // Idempotent pembayaran insert
    let { data: pembayaran } = await admin
      .from("pembayaran")
      .select("id")
      .eq("order_id", orderId)
      .maybeSingle();

    if (!pembayaran) {
      const { data: inserted, error: payError } = await admin
        .from("pembayaran")
        .insert({
          total_bayar: bookingMeta.b,
          metode_pembayaran: paymentType ?? "Midtrans",
          order_id: orderId,
          user: bookingMeta.u,
        })
        .select("id")
        .single();

      if (payError || !inserted) {
        console.error("Webhook gagal menyimpan pembayaran:", payError);
        return NextResponse.json(
          { error: "Gagal menyimpan pembayaran." },
          { status: 500 },
        );
      }
      pembayaran = inserted;
    }

    // Idempotent booking insert
    const { data: existingBooking } = await admin
      .from("booking")
      .select("id")
      .eq("id_pembayaran", pembayaran.id)
      .maybeSingle();

    if (!existingBooking) {
      const { error: bookingError } = await admin.from("booking").insert({
        tanggal: bookingMeta.t,
        jam: bookingMeta.j,
        waktu: bookingMeta.w,
        lapangan: bookingMeta.l,
        id_pembayaran: pembayaran.id,
        user: bookingMeta.u,
      });

      if (bookingError) {
        console.error("Webhook gagal menyimpan booking:", bookingError);
        return NextResponse.json(
          { error: "Gagal menyimpan booking." },
          { status: 500 },
        );
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error("Error memproses webhook Midtrans:", error);
    return NextResponse.json(
      { error: "Gagal memproses notifikasi." },
      { status: 500 },
    );
  }
}
