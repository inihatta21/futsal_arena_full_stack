import { supabase } from "@/app/supabase/supabase-client";
import { type AppRole, hasAppRole } from "./RoleGuard";

export const GENERIC_LOGIN_ERROR = "Email atau password salah.";

type LoginResult = { ok: true } | { ok: false; errorMessage: string };

const ROLE_DENIED_MESSAGES: Record<AppRole, string> = {
  user: "Akun admin atau owner tidak dapat login sebagai user.",
  admin: "Halaman ini hanya dapat diakses oleh admin.",
  owner: "Akses ditolak. Halaman ini hanya untuk owner.",
};

/**
 * Signs in with email and password, verifies the account holds the expected role,
 * logs the actual error reason to the console for debugging, and returns a generic
 * UI error message on any failure.
 */
export async function loginWithRole({
  email,
  password,
  role,
}: {
  email: string;
  password: string;
  role: AppRole;
}): Promise<LoginResult> {
  const client = supabase();

  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      console.log(`Login ${role} error:`, error.message, error);
      return { ok: false, errorMessage: GENERIC_LOGIN_ERROR };
    }

    if (!data.user) {
      console.log(
        `Login ${role} error: Supabase tidak mengembalikan data pengguna.`,
      );
      return { ok: false, errorMessage: GENERIC_LOGIN_ERROR };
    }

    if (!hasAppRole(data.user, role)) {
      const { error: signOutError } = await client.auth.signOut();
      if (signOutError) {
        console.log(
          `Login ${role} error: ${ROLE_DENIED_MESSAGES[role]} Sesi gagal ditutup:`,
          signOutError.message,
          signOutError,
        );
        return { ok: false, errorMessage: GENERIC_LOGIN_ERROR };
      }

      console.log(
        `Login ${role} error: ${ROLE_DENIED_MESSAGES[role]}`,
        `(role akun: ${data.user.app_metadata?.role ?? "user"})`,
      );
      return { ok: false, errorMessage: GENERIC_LOGIN_ERROR };
    }

    return { ok: true };
  } catch (error) {
    console.log(
      `Login ${role} unexpected error:`,
      error instanceof Error ? error.message : error,
      error,
    );
    return { ok: false, errorMessage: GENERIC_LOGIN_ERROR };
  }
}
