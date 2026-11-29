import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/app/supabase/supabase-client";

export async function GET(request: Request) {
  const authorization = request.headers.get("authorization");
  const accessToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

  if (!accessToken) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  const adminClient = supabaseAdmin();
  const { data: authData, error: authError } =
    await adminClient.auth.getUser(accessToken);

  if (authError || !authData.user) {
    if (authError) {
      console.error("Gagal memverifikasi sesi laporan owner:", authError.message);
    }
    return NextResponse.json({ error: "Sesi tidak valid." }, { status: 401 });
  }

  if (authData.user.app_metadata?.role !== "owner") {
    return NextResponse.json({ error: "Akses hanya untuk owner." }, { status: 403 });
  }

  const { data, error } = await adminClient
    .from("pembayaran")
    .select(
      "id, total_bayar, metode_pembayaran, order_id, user, created_at, user_data:users(first_name, last_name)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Gagal memuat pembayaran untuk laporan owner:", error.message);
    return NextResponse.json(
      { error: "Data pembayaran tidak dapat dimuat." },
      { status: 500 },
    );
  }

  return NextResponse.json(data);
}
