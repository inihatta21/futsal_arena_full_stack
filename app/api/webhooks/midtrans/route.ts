import { NextResponse } from "next/server";
import {
  type MidtransStatusResponse,
  syncMidtransTransaction,
  verifyMidtransSignature,
} from "@/app/lib/midtrans-booking";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as MidtransStatusResponse;
    const {
      order_id: orderId,
      status_code: statusCode,
      gross_amount: grossAmount,
      signature_key: signatureKey,
    } = body;

    if (!orderId || !statusCode || !grossAmount || !signatureKey) {
      return NextResponse.json(
        { error: "Payload notifikasi tidak lengkap." },
        { status: 400 },
      );
    }

    const isValid = verifyMidtransSignature({
      orderId,
      statusCode,
      grossAmount,
      signatureKey,
    });

    if (!isValid) {
      return NextResponse.json(
        { error: "Signature tidak valid." },
        { status: 403 },
      );
    }

    const result = await syncMidtransTransaction(body);
    return NextResponse.json(
      { received: true, ...result },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error memproses webhook Midtrans:", error);
    return NextResponse.json(
      { error: "Gagal memproses notifikasi." },
      { status: 500 },
    );
  }
}
