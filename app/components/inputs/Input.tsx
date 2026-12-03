"use client";

import { cn } from "@/app/helper/util";
import { Text } from "../headings/Text";
import { useState } from "react";

export function Input({
  placeholder,
  name,
  type = "text",
  change = undefined,
  label = "",
  subLabel = "",
  value,
  required = false,
  showPasswordToggle = false,
  min,
}: {
  placeholder: string;
  name: string;
  type?: string;
  change?: React.ChangeEventHandler<HTMLInputElement>;
  label?: string;
  subLabel?: string;
  value?: string;
  required?: boolean;
  showPasswordToggle?: boolean;
  min?: string;
}) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const canTogglePassword = type === "password" && showPasswordToggle;

  return (
    <div className={cn("flex flex-col gap-[5px]")}>
      <Text text={label} style={["font-bold", "text-white"]} />
      <div className={cn("relative w-full")}>
        <input
          className={cn(
            "w-full rounded-[10px] border-4 border-(--color-lime)",
            "bg-(--color-white) px-[25px] py-[13px]",
            canTogglePassword && "pr-[58px]",
          )}
          placeholder={placeholder}
          name={name}
          id={name}
          type={canTogglePassword && isPasswordVisible ? "text" : type}
          onChange={change}
          value={value}
          required={required}
          min={min}
        />
        {canTogglePassword && (
          <button
            type="button"
            onClick={() => setIsPasswordVisible((visible) => !visible)}
            aria-label={isPasswordVisible ? "Sembunyikan password" : "Lihat password"}
            aria-pressed={isPasswordVisible}
            className={cn(
              "absolute inset-y-0 right-[16px] flex items-center",
              "text-(--color-gray) hover:text-black",
            )}
          >
            {isPasswordVisible ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className={cn("h-[21px] w-[21px]")}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                <path d="M9.9 5.2A10.8 10.8 0 0112 5c5.5 0 9 7 9 7a15.7 15.7 0 01-3 3.8M6.2 6.2C3.9 7.8 2 12 2 12s3.5 7 10 7a10.7 10.7 0 004.1-.8" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className={cn("h-[21px] w-[21px]")}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        )}
      </div>
      <Text text={subLabel} type="medium" style={["text-(--color-gray)"]} />
    </div>
  );
}
