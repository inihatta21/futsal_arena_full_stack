// @ts-ignore midtrans-client does not provide TypeScript declarations.
import midtransClient from "midtrans-client"

export const midtrans = new midtransClient.Snap({
  isProduction: false,
  clientKey: process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ?? "",
  serverKey: process.env.NEXT_PUBLIC_MIDTRANS_SERVER_KEY ?? "",
})