import { cn } from "@/app/helper/util";

export function Textrea({
  placeholder,
  name,
  change = undefined,
  device = "other",
}: {
  placeholder: string;
  name: string;
  change?: () => void | undefined;
  device?: "mobile" | "other";
}) {
  return (
    <>
      {device === "other" ? (
        <textarea
          className={cn(
            "px-[25px] py-[13px]",
            "rounded-[10px]",
            "border-4 border-(--color-lime)",
            "w-[481px] h-[253px]",
            "resize-none",
          )}
          placeholder={placeholder}
          id={name}
          name={name}
          onChange={change}
        ></textarea>
      ) : (
        <textarea
          className={cn(
            "px-[25px] py-[13px]",
            "rounded-[10px]",
            "border-4 border-(--color-lime)",
            "w-[261px] h-[253px]",
            "resize-none",
          )}
          placeholder={placeholder}
          id={name}
          name={name}
          onChange={change}
        ></textarea>
      )}
    </>
  );
}
