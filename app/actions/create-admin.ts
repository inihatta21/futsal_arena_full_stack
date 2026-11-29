"use server";

import { supabaseAdmin } from "../supabase/supabase-client";

export async function createAdminAccount() {
  const adminClient = supabaseAdmin();

  // 1. Buat user di Supabase Auth
  const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
    email: "inihatta21@gmail.com",
    password: "admin123",
    email_confirm: true,
    user_metadata: {
      first_name: "admin",
      last_name: "futsal",
      role: "admin",
    },
    app_metadata: {
      role: "admin",
    },
  });

  if (authError || !authData.user) {
    return { status: false, message: authError?.message || "Gagal membuat user" };
  }

  const user = authData.user;

  // 2. Masukkan data profil ke tabel "users"
  const { data: profileData, error: profileError } = await adminClient
    .from("users")
    .insert({
      first_name: user.user_metadata.first_name,
      last_name: user.user_metadata.last_name,
      user: user.id,
    })
    .select()
    .single();

  if (profileError) {
    return { status: false, message: profileError.message };
  }

  return { status: true, user: profileData };
}
