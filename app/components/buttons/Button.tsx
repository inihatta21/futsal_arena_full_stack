import { cn } from "@/app/helper/util";
import Image from "next/image";

export function Button({
  name,
  type = "button",
  event = undefined,
  icon = "",
  disabled = false,
  className,
}: {
  name: string;
  type?: "submit" | "button" | "reset";
  event?: () => void | undefined;
  icon?: string | "";
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      onClick={event}
      className={cn(
        "font-calistoga font-bold",
        "cursor-pointer",
        "px-[29px] py-[17px]",
        "bg-(--color-lime)",
        "rounded-[15px]",
        "flex items-center gap-[10px]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      type={type}
      disabled={disabled}
    >
      {icon === "" ? (
        false
      ) : (
        <span className={cn("inline-block")}>
          <Image src={icon} height={24} width={24} alt={name} />
        </span>
      )}
      {name}
    </button>
  );
}
