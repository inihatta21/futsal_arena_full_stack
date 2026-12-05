import "server-only";
import midtransClient from "midtrans-client";
import {
  getMidtransServerKey,
  isMidtransProduction,
  MidtransConfigurationError,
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
  const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY?.trim() ?? "";
  const isProduction = isMidtransProduction(serverKey);

  if (!clientKey || !clientKey.includes("-client-")) {
    throw new MidtransConfigurationError(
      "NEXT_PUBLIC_MIDTRANS_CLIENT_KEY belum diatur atau formatnya tidak valid.",
    );
  }
  if (clientKey.startsWith("SB-") === isProduction) {
    throw new MidtransConfigurationError(
      "Server Key dan Client Key Midtrans harus menggunakan mode yang sama.",
    );
  }

  const midtrans = new midtransClient.Snap({
    isProduction,
    clientKey,
    serverKey,
  });

  return midtrans.createTransaction(parameters);
}