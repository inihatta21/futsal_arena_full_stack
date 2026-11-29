"use client";

import { Text } from "@/app/components/headings/Text";
import { cn } from "@/app/helper/util";
import { loginWithRole } from "@/app/components/auth/login-helper";
import { FormLogin, RegisterLoginTitle } from "@/app/user/Compound";
import { useRouter } from "next/navigation";
import { useState } from "react";

function LoginAdmin() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // state data
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // handle change
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // handle submit
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const result = await loginWithRole({
        email: formData.email,
        password: formData.password,
        role: "admin",
      });

      if (!result.ok) {
        setError(result.errorMessage);
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={cn("flex flex-col gap-[30px]")}>
      {/* title */}
      <RegisterLoginTitle
        title="Admin Login"
        subTitle="Masuk menggunakan akun admin futsal arena."
      />

      {error ? (
        <div>
          <Text
            text={error}
            style={[
              "bg-red-200",
              "rounded-[10px]",
              "px-[25px] py-[15px]",
              " border-2 border-red-500",
              "text-red-500",
            ]}
          />
        </div>
      ) : (
        false
      )}

      {/* login form */}
      <FormLogin
        isAdmin={true}
        change={handleChange}
        submitEvent={handleSubmit}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}

export default LoginAdmin;
