"use client";

import { supabase } from "@/app/supabase/supabase-client";
import { Button } from "@/app/components/buttons/Button";
import { Input } from "@/app/components/inputs/Input";
import { Text } from "@/app/components/headings/Text";
import { cn } from "@/app/helper/util";
import Link from "next/link";
import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";

export default function ResetPasswordPage({
  loginHref = "/user/login",
  forgotPasswordHref = "/user/forgotPassword",
}: {
  loginHref?: string;
  forgotPasswordHref?: string;
}) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isRecoverySession, setIsRecoverySession] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const client = supabase();

    async function checkRecoverySession() {
      try {
        const { data, error } = await client.auth.getSession();
        if (error) throw error;

        if (active) {
          setIsRecoverySession(Boolean(data.session));
        }
      } catch (error) {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Tautan reset tidak valid atau sudah kedaluwarsa.",
          );
        }
      } finally {
        if (active) setIsCheckingSession(false);
      }
    }

    void checkRecoverySession();
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" || session) {
        setIsRecoverySession(Boolean(session));
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.name === "password") {
      setPassword(event.target.value);
    } else {
      setConfirmPassword(event.target.value);
    }
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    if (password !== confirmPassword) {
      setErrorMessage("Konfirmasi password tidak sama.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const { error } = await supabase().auth.updateUser({ password });
      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setSuccessMessage("Password berhasil diubah. Silakan login kembali.");
      setIsRecoverySession(false);
      const { error: signOutError } = await supabase().auth.signOut();
      if (signOutError) {
        setErrorMessage(
          `Password berhasil diubah, tetapi sesi belum dapat ditutup: ${signOutError.message}`,
        );
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Password gagal diperbarui. Silakan coba kembali.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={cn("flex flex-col gap-[24px]")}>
      <div className={cn("flex flex-col gap-[6px]")}>
        <h1 className={cn("font-calistoga text-[25px] text-(--color-lime)")}>
          Atur Password Baru
        </h1>
        <Text
          text="Masukkan password baru untuk akun Anda."
          style={["text-white"]}
        />
      </div>

      {errorMessage && (
        <Text
          text={errorMessage}
          style={[
            "rounded-[10px]",
            "border-2 border-red-500",
            "bg-red-100 px-[20px] py-[12px]",
            "text-red-700",
          ]}
        />
      )}
      {successMessage && (
        <div className={cn("flex flex-col gap-[10px]")}>
          <Text
            text={successMessage}
            style={[
              "rounded-[10px]",
              "border-2 border-green-600",
              "bg-green-100 px-[20px] py-[12px]",
              "text-green-800",
            ]}
          />
          <Link href={loginHref} className={cn("w-fit underline text-white")}>
            Ke halaman login
          </Link>
        </div>
      )}

      {successMessage ? null : isCheckingSession ? (
        <Text text="Memvalidasi tautan reset..." style={["text-white"]} />
      ) : !isRecoverySession ? (
        <div className={cn("flex flex-col gap-[12px]")}>
          <Text
            text="Sesi reset tidak ditemukan. Minta tautan reset baru untuk melanjutkan."
            style={["text-white"]}
          />
          <Link
            href={forgotPasswordHref}
            className={cn("w-fit underline text-white")}
          >
            Minta tautan reset baru
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className={cn("flex max-w-[361px] flex-col gap-[17px]")}
        >
          <Input
            name="password"
            type="password"
            showPasswordToggle
            placeholder="Masukkan password baru"
            label="Password baru"
            subLabel="Gunakan password yang memenuhi kebijakan keamanan akun."
            value={password}
            change={handleChange}
            required
          />
          <Input
            name="confirmPassword"
            type="password"
            showPasswordToggle
            placeholder="Ulangi password baru"
            label="Konfirmasi password"
            value={confirmPassword}
            change={handleChange}
            required
          />
          <Button
            type="submit"
            name={isSubmitting ? "Menyimpan..." : "Simpan password baru"}
            disabled={isSubmitting}
          />
        </form>
      )}
    </div>
  );
}
