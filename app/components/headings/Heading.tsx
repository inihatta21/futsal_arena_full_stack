import { cn } from "@/app/helper/util";

export function Heading({
  style = [],
  text,
  type = "heading1",
}: {
  style?: string[];
  text: string;
  type?: "heading1" | "heading2" | "heading3";
}) {
  return (
    <>
      {type === "heading1" ? (
        <h1 className={cn(...style, "font-calistoga text-[25px]")}>{text}</h1>
      ) : type === "heading2" ? (
        <h1 className={cn(...style, "font-calistoga text-[20px]")}>{text}</h1>
      ) : (
        <h1 className={cn(...style, "font-calistoga text-[18px]")}>{text}</h1>
      )}
    </>
  );
}
