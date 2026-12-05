import "server-only";

export function getMidtransServerKey(): string {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();

  if (!serverKey) {
    throw new Error("MIDTRANS_SERVER_KEY belum dikonfigurasi.");
  }
  if (!serverKey.includes("-server-")) {
    throw new Error(
      "Server Key Midtrans tidak valid: gunakan Server Key, bukan Client Key.",
    );
  }

  return serverKey;
}

export function isMidtransProduction(serverKey: string): boolean {
  return !serverKey.startsWith("SB-");
}
