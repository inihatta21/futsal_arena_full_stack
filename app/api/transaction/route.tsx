"use server";

import { createTransction } from "@/app/helper/util";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const parameter = {
      transaction_details: {
        order_id: `TRANSACTION-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
        gross_amount: parseInt(body.total_bayar),
      },
      customer_details: {
        first_name: body.user.first_name,
        last_name: body.user.last_name,
        email: body.user.email,
      },
    };

    const transaction = await createTransction(parameter);

    return NextResponse.json(transaction, { status: 200 });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Gagal membuat transaksi" },
      { status: 500 },
    );
  }
}
