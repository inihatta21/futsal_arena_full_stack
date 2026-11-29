import { cn } from "@/app/helper/util";

export function Text({
  text,
  type = "regular",
  style = []
}: {
  text: string;
  type?: "mini" | "regular" | "medium";
  style?: string[]
}) {
  return (
    <>
      {type === "regular" ? (
        <p className={cn(...style,"text-[15px]")}>{text}</p>
      ) : type === "medium" ? (
        <p className={cn(...style,"text-[12px]")}>{text}</p>
      ) : (
        <p className={cn(...style,"text-[10px]")}>{text}</p>
      )}
    </>
  );
}
