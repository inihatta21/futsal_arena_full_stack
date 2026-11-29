import { supabase } from "../supabase/supabase-client";

export type PembayaranRecord = {
  id: number;
  total_bayar: number;
  metode_pembayaran: string;
  order_id: string;
  user: number;
  created_at: string;
  user_data:
    | { first_name: string; last_name: string }
    | { first_name: string; last_name: string }[]
    | null;
};

export async function getPembayaran(): Promise<PembayaranRecord[]> {
  const { data, error } = await supabase()
    .from("pembayaran")
    .select(
      "id, total_bayar, metode_pembayaran, order_id, user, created_at, user_data:users(first_name, last_name)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
