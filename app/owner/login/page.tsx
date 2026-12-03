"use client";

import { Button } from "@/app/components/buttons/Button";
import { Input } from "@/app/components/inputs/Input";
import { Text } from "@/app/components/headings/Text";
import { cn } from "@/app/helper/util";
import { loginWithRole } from "@/app/components/auth/login-helper";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";

export default function OwnerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.name === "email") {
      setEmail(event.target.value);
    } else {
      setPassword(event.target.value);
    }
    setErrorMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await loginWithRole({
        email,
        password,
        role: "owner",
      });

      if (!result.ok) {
        setErrorMessage(result.errorMessage);
        return;
      }

      router.replace("/owner/dashboard");
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={cn("flex flex-col gap-[30px]")}>
      <div>
        <h1 className={cn("font-calistoga text-[30px] text-(--color-lime)")}>
          Owner Login
        </h1>
        <Text
          text="Masuk menggunakan akun owner futsal arena."
          style={["text-(--color-white)"]}
        />
      </div>

      {errorMessage && (
        <Text
          text={errorMessage}
          style={[
            "rounded-[10px]",
            "border-2 border-red-500",
            "bg-red-200 px-[25px] py-[15px]",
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
          placeholder="Masukkan email"
          label="Email"
          subLabel="Email akun owner"
          value={email}
          change={handleChange}
          required
        />
        <Input
          name="password"
          type="password"
          showPasswordToggle
          placeholder="Masukkan password"
          label="Password"
          subLabel="Password akun owner"
          value={password}
          change={handleChange}
          required
        />
        <Link
          href="/owner/forgotPassword"
          className={cn("w-fit underline text-white")}
        >
          Lupa password?
        </Link>
        <div>
          <Button
            type="submit"
            name={isSubmitting ? "Memproses..." : "Login"}
            disabled={isSubmitting}
          />
        </div>
      </form>
    </div>
  );
}
