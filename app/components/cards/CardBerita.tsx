import { cn, pressText } from "@/app/helper/util";
import { Text } from "../headings/Text";

export function CardBerita({
  judul,
  informasi,
  onClick,
}: {
  judul: string;
  informasi: string;
  onClick?: () => void;
}) {
  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? `Buka berita: ${judul}` : undefined}
      aria-haspopup={onClick ? "dialog" : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={cn(
        "max-w-[331px]",
        "rounded-[15px]",
        "p-[25px]",
        "shadow-lg",
        "bg-(--color-white)",
        onClick &&
          "cursor-pointer text-left outline-offset-2 focus-visible:outline-2 focus-visible:outline-(--color-lime)",
      )}
    >
      <h1 className={cn("font-bold text-[15px]")}>{pressText(judul, 3)}</h1>
      <Text
        type="medium"
        style={["font-bold", "text-(--color-gray)"]}
        text={pressText(informasi, 12)}
      />
    </div>
  );
}
