import "server-only";

export class MidtransConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MidtransConfigurationError";
  }
}

export function getMidtransServerKey(): string {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();

  if (!serverKey) {
    throw new MidtransConfigurationError(
      "Konfigurasi pembayaran belum lengkap. Atur MIDTRANS_SERVER_KEY sebagai environment variable server di Vercel, lalu deploy ulang.",
    );
  }
  if (!serverKey.includes("-server-")) {
    throw new MidtransConfigurationError(
      "MIDTRANS_SERVER_KEY tidak valid. Gunakan Server Key Midtrans yang sesuai dengan mode Client Key.",
    );
  }

  return serverKey;
}

export function isMidtransProduction(serverKey: string): boolean {
  return !serverKey.startsWith("SB-");
}
