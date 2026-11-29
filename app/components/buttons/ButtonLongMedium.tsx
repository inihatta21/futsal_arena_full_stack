import { cn } from "@/app/helper/util";
import Image from "next/image";

export function ButtonLongMedium({
  name,
  type = "button",
  event = undefined,
  icon = "",
}: {
  name: string;
  type?: "submit" | "button" | "reset";
  event?: () => void | undefined;
  icon?: string;
}) {
  return (
    <button
      className={cn(
        "font-inter",
        "px-[29px] py-[7px]",
        "rounded-[10px]",
        "bg-(--color-lime)",
        "flex items-center gap-[10px]",
      )}
      onClick={event}
      type={type}
    >
      {name}
      {icon === "" ? (
        false
      ) : (
        <span className={cn("inline-block")}>
          <Image src={icon} height={24} width={24} alt={name} />
        </span>
      )}
    </button>
  );
}
