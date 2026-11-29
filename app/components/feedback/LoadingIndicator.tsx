import { cn } from "@/app/helper/util";

export function LoadingIndicator({
  label = "Memuat data...",
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex items-center gap-[10px]", "py-[12px]")}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-block h-[18px] w-[18px] animate-spin rounded-full",
          "border-2 border-(--color-gray) border-t-(--color-lime)",
        )}
      />
      <span className={cn("text-[13px] text-(--color-gray)")}>{label}</span>
    </div>
  );
}
