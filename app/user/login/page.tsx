"use client";

import { cn } from "@/app/helper/util";
import { FormLogin, RegisterLoginTitle } from "../Compound";
import { Text } from "@/app/components/headings/Text";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoginUserType } from "@/app/types/data-type";
import { loginWithRole } from "@/app/components/auth/login-helper";

function LoginUser() {
  const router = useRouter();
  const [formData, setFormData] = useState<LoginUserType>({
    email: "",
    password: "",
  });
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    setFormData((prev) => ({
    ...prev,
    [name]: value,
    }));
    setLoginError(null);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setLoginError(null);
    try {
      const result = await loginWithRole({
        email: formData.email,
        password: formData.password,
        role: "user",
      });

      if (!result.ok) {
        setLoginError(result.errorMessage);
        return;
      }

      router.replace("/beranda");
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={cn("flex flex-col gap-[30px]")}>
      {/* title */}
      <RegisterLoginTitle
        title="Login"
        subTitle="Welcome back to the futsal arena"
      />

      {loginError && (
        <Text
          text={loginError}
          style={[
            "rounded-[10px]",
            "border-2 border-red-500",
            "bg-red-200 px-[25px] py-[15px]",
            "text-red-700",
          ]}
        />
      )}

      <FormLogin
        change={handleChange}
        submitEvent={handleSubmit}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}

export default LoginUser;
