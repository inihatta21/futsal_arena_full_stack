import { createMidtransTransaction } from "@/app/lib/midtrans-client";
import {
  MidtransApiError,
  fetchMidtransTransactionStatus,
  getConfirmedBookingByOrderId,
  syncMidtransTransaction,
} from "@/app/lib/midtrans-booking";
import { MidtransConfigurationError } from "@/app/lib/midtrans-config";
import { NextResponse } from "next/server";

function getMidtransHttpStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null) return undefined;

  const errorRecord = error as Record<string, unknown>;
  const rawClientData = errorRecord.rawHttpClientData;
  const rawStatus =
    typeof rawClientData === "object" && rawClientData !== null
      ? (rawClientData as Record<string, unknown>).status
      : undefined;
  const status =
    errorRecord.httpStatusCode ?? errorRecord.status ?? rawStatus;

  return typeof status === "number" ? status : undefined;
}

function getMidtransErrorDetails(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message.slice(0, 500),
    };
  }

  return {
    name: "UnknownError",
    message: typeof error === "string" ? error.slice(0, 500) : "Unknown error",
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const requestUrl = new URL(request.url);
    const siteOrigin =
      process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : requestUrl.origin);

    const orderId = `TRANSACTION-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const customField1 = body.booking
      ? JSON.stringify({
          u: Number(body.booking.user),
          t: String(body.booking.tanggal ?? ""),
          j: Number(body.booking.jam),
          w: Number(body.booking.waktu),
          l: Number(body.booking.lapangan),
          b: parseInt(body.total_bayar, 10),
        })
      : undefined;

    const parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount: parseInt(body.total_bayar),
      },
      callbacks: {
        finish: `${siteOrigin}/beranda/checkout`,
      },
      customer_details: {
        first_name: body.user.first_name,
        last_name: body.user.last_name,
        email: body.user.email,
      },
      ...(customField1 ? { custom_field1: customField1 } : {}),
    };

    const transaction = await createMidtransTransaction(parameter);

    return NextResponse.json(
      { ...transaction, order_id: orderId },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof MidtransConfigurationError) {
      console.error("Konfigurasi Midtrans belum lengkap.");
      return NextResponse.json(
        { error: error.message },
        { status: 503 },
      );
    }

    const status = getMidtransHttpStatus(error);
    if (status === 401) {
      console.error("Midtrans menolak kredensial transaksi (HTTP 401).");
      return NextResponse.json(
        {
          error:
            "Kredensial Midtrans ditolak. Pastikan MIDTRANS_SERVER_KEY sesuai dengan mode Sandbox atau Production.",
        },
        { status: 502 },
      );
    }

    console.error("Gagal membuat transaksi Midtrans.", {
      status: status ?? "unknown",
      ...getMidtransErrorDetails(error),
    });
    return NextResponse.json(
      { error: "Gagal membuat transaksi Midtrans. Silakan coba kembali." },
      { status: 502 },
    );
  }
}

export async function GET(request: Request) {
  const orderId = new URL(request.url).searchParams.get("order_id");
  if (!orderId || !/^TRANSACTION-\d{13}-\d{4}$/.test(orderId)) {
    return NextResponse.json(
      { error: "ID transaksi tidak valid." },
      { status: 400 },
    );
  }

  try {
    const existing = await getConfirmedBookingByOrderId(orderId);
    if (existing.confirmed) {
      return NextResponse.json(
        {
          order_id: orderId,
          transaction_status: "settlement",
          payment_type: existing.paymentType,
          booking_status: "CONFIRMED",
        },
        { status: 200, headers: { "Cache-Control": "no-store" } },
      );
    }

    const result = await fetchMidtransTransactionStatus(orderId);
    const syncResult = await syncMidtransTransaction(result);

    return NextResponse.json(
      {
        order_id: orderId,
        transaction_status: result.transaction_status,
        payment_type: result.payment_type,
        fraud_status: result.fraud_status,
        booking_status: syncResult.bookingStatus,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof MidtransApiError && error.status === 404) {
      return NextResponse.json(
        {
          order_id: orderId,
          transaction_status: "pending",
          booking_status: "PENDING",
        },
        { status: 200, headers: { "Cache-Control": "no-store" } },
      );
    }

    if (error instanceof MidtransApiError && error.status === 403) {
      return NextResponse.json(
        {
          error: error.message,
        },
        { status: 403, headers: { "Cache-Control": "no-store" } },
      );
    }

    console.error("Gagal memeriksa status transaksi Midtrans:", error);
    return NextResponse.json(
      { error: "Status transaksi tidak dapat diperiksa." },
      { status: 502 },
    );
  }
}
