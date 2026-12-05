import "server-only";
import midtransClient from "midtrans-client";
import {
  getMidtransServerKey,
  isMidtransProduction,
} from "@/app/lib/midtrans-config";

type MidtransTransactionParameters = {
  transaction_details: {
    order_id: string;
    gross_amount: number;
  };
  callbacks: {
    finish: string;
  };
  customer_details: {
    first_name: string;
    last_name: string;
    email: string;
  };
  custom_field1?: string;
};

export async function createMidtransTransaction(
  parameters: MidtransTransactionParameters,
) {
  const serverKey = getMidtransServerKey();
  const midtrans = new midtransClient.Snap({
    isProduction: isMidtransProduction(serverKey),
    clientKey: process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ?? "",
    serverKey,
  });

  return midtrans.createTransaction(parameters);
}