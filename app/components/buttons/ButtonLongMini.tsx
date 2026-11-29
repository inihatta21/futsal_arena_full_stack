import { cn } from "@/app/helper/util";
import Image from "next/image";

export function ButtonLongMini({
  name,
  type = "button",
  event = undefined,
  icon = "",
}: {
  name: string;
  type?: "button" | "reset" | "submit";
  event?: () => void | undefined;
  icon?: string | "";
}) {
  return (
    <button
      className={cn(
        "flex items-center gap-[10px]",
        "px-[38px] py-[6px]",
        "rounded-[10px]",
        "bg-(--color-lime)",
      )}
      onClick={event}
      type={type}
    >
      {name}
      {icon === "" ? (
        false
      ) : (
        <span>
          <Image src={icon} alt={name} width={24} height={24} />
        </span>
      )}
    </button>
  );
}
