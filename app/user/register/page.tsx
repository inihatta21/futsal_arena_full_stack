"use client";

import { cn } from "@/app/helper/util";
import { RegisterForm, RegisterLoginTitle } from "../Compound";
import { useState } from "react";
import { RegisterUserType } from "@/app/types/data-type";
import { UserAuth } from "@/app/context/AuthContext";
import { supabase } from "@/app/supabase/supabase-client";
import { Text } from "@/app/components/headings/Text";
import { alertSuccess } from "@/app/components/alert/alert";
import { useRouter } from "next/navigation";

function Register() {
  // context
  const auth = UserAuth();
  const navigate = useRouter()

  // data state
  const [formData, setFormData] = useState<RegisterUserType>({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
  });

  const [errorRegister, setErrorRegister] = useState<string | null>(null);
  const [errorInsert, setInsertError] = useState<string | null>(null);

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

    // sign up
    const { data: signUpData, error: signUpError } = await supabase().auth.signUp(
      {
        email: formData.email,
        password: formData.password,
      },
    );

    if (signUpError) {
      setErrorRegister(signUpError.message);
    } else {
      // insert to users table public
      const { error: insertError } = await supabase().from("users").insert({
        user: signUpData.user?.id,
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email
      });

      if (insertError) {
        setInsertError(insertError.message);
      } else {
        alertSuccess("Success", "Register user success")
        // redirect to login
        navigate.push("/user/login")
      }
    }
  }

  return (
    <div className={cn("flex flex-col gap-[30px]")}>
      {/* title */}
      <RegisterLoginTitle
        title="Register"
        subTitle="Wellcome to futsal arena"
      />

      {errorRegister ? (
        <Text
          text={errorRegister}
          style={[
            "bg-red-200",
            "rounded-[10px]",
            "px-[25px] py-[6px]",
            " border-2 border-red-500",
            "text-red-500",
          ]}
        />
      ) : errorInsert ? (
        <Text text="coba nanti, sistem sedang diperbarui" />
      ) : (
        false
      )}

      {/* form */}
      <RegisterForm change={handleChange} submitEvent={handleSubmit} />
    </div>
  );
}

export default Register;
