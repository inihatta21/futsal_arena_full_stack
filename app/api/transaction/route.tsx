"use server";

import { createTransction } from "@/app/helper/util";
import { midtrans } from "@/app/lib/midtrans-client";
import { NextResponse } from "next/server";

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
    };

    const transaction = await createTransction(parameter);

    return NextResponse.json(
      { ...transaction, order_id: orderId },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Gagal membuat transaksi" },
      { status: 500 },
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
    const result = await (
      midtrans as typeof midtrans & {
        transaction: {
          status: (id: string) => Promise<{
            transaction_status?: string;
            payment_type?: string;
            fraud_status?: string;
          }>;
        };
      }
    ).transaction.status(orderId);

    return NextResponse.json(
      {
        transaction_status: result.transaction_status,
        payment_type: result.payment_type,
        fraud_status: result.fraud_status,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Gagal memeriksa status transaksi Midtrans:", error);
    return NextResponse.json(
      { error: "Status transaksi tidak dapat diperiksa." },
      { status: 502 },
    );
  }
}
