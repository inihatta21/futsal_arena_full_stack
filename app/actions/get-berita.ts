import { supabase } from "../supabase/supabase-client";

export async function getBerita() {
  const { data, error } = await supabase()
    .from("berita")
    .select("id, judul, informasi")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function createBerita(input: {
  judul: string;
  informasi: string;
}) {
  const judul = input.judul.trim();
  const informasi = input.informasi.trim();

  if (!judul || !informasi) {
    return {
      status: false as const,
      error: "Judul dan informasi berita wajib diisi.",
    };
  }

  const { error } = await supabase().from("berita").insert({
    judul,
    informasi,
  });

  if (error) {
    return { status: false as const, error: error.message };
  }

  return { status: true as const };
}

export async function updateBerita(
  id: number,
  input: { judul: string; informasi: string },
) {
  const judul = input.judul.trim();
  const informasi = input.informasi.trim();

  if (!judul || !informasi) {
    return {
      status: false as const,
      error: "Judul dan informasi berita wajib diisi.",
    };
  }

  const { data, error } = await supabase()
    .from("berita")
    .update({ judul, informasi })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { status: false as const, error: error.message };
  }
  if (!data) {
    return { status: false as const, error: "Data berita tidak ditemukan." };
  }

  return { status: true as const };
}

export async function deleteBerita(id: number) {
  const { data, error } = await supabase()
    .from("berita")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { status: false as const, error: error.message };
  }
  if (!data) {
    return { status: false as const, error: "Data berita tidak ditemukan." };
  }

  return { status: true as const };
}
