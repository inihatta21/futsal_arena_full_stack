import { cn } from "@/app/helper/util";

export function Title({ type = "normal" }: { type?: "medium" | "normal" }) {
  return (
    <>
      {type === "normal" ? (
        <h1
          className={cn(
            "font-extrabold font-inter",
            "text-[40px] text-(--color-white)",
          )}
        >
          Futsal{" "}
          <span className={cn("italic", "text-(--color-lime)")}>Arena</span>
        </h1>
      ) : (
        <h1
          className={cn(
            "font-extrabold font-inter",
            "text-[25px] text-(--color-white)",
          )}
        >
          Futsal{" "}
          <span className={cn("italic", "text-(--color-lime)")}>Arena</span>
        </h1>
      )}
    </>
  );
}
