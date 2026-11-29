"use client";

import { supabase } from "@/app/supabase/supabase-client";
import { Button } from "@/app/components/buttons/Button";
import { Input } from "@/app/components/inputs/Input";
import { Text } from "@/app/components/headings/Text";
import { cn } from "@/app/helper/util";
import Link from "next/link";
import { useState, type FormEvent, type ChangeEvent } from "react";

export default function ForgotPasswordPage({
  resetPath = "/user/resetPassword",
  loginHref = "/user/login",
}: {
  resetPath?: string;
  loginHref?: string;
}) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value);
    setMessage(null);
    setErrorMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setMessage(null);
    setErrorMessage(null);
    try {
      const redirectTo = new URL(resetPath, window.location.origin).toString();
      const { error } = await supabase().auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo },
      );

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setMessage(
        "Jika email terdaftar, tautan untuk mengatur ulang password akan dikirim. Silakan periksa kotak masuk dan folder spam.",
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Permintaan reset password gagal. Silakan coba kembali.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={cn("flex flex-col gap-[24px]")}>
      <div className={cn("flex flex-col gap-[6px]")}>
        <h1 className={cn("font-calistoga text-[25px] text-(--color-lime)")}>
          Lupa Password
        </h1>
        <Text
          text="Masukkan email akun Anda. Supabase akan mengirim tautan untuk mengatur ulang password."
          style={["text-white"]}
        />
      </div>

      {message && (
        <Text
          text={message}
          style={[
            "rounded-[10px]",
            "border-2 border-green-600",
            "bg-green-100 px-[20px] py-[12px]",
            "text-green-800",
          ]}
        />
      )}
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

      <form
        onSubmit={handleSubmit}
        className={cn("flex max-w-[361px] flex-col gap-[17px]")}
      >
        <Input
          name="email"
          type="email"
          placeholder="Masukkan email akun"
          label="Email"
          subLabel="Tautan reset akan dikirim ke alamat email ini."
          value={email}
          change={handleChange}
          required
        />
        <Button
          type="submit"
          name={isSubmitting ? "Mengirim..." : "Kirim tautan reset"}
          disabled={isSubmitting}
        />
      </form>

      <Link href={loginHref} className={cn("w-fit underline text-white")}>
        Kembali ke login
      </Link>
    </div>
  );
}
