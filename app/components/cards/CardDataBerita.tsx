import { cn, pressText } from "@/app/helper/util";
import { Heading } from "../headings/Heading";
import { Text } from "../headings/Text";
import Image from "next/image";
import EditIcon from "@/app/assets/edit.svg";
import HapusIcon from "@/app/assets/trash-2.svg";

export function CardDataBerita({
  judul,
  informasi,
  device = "mobile",
  onEdit,
  onDelete,
}: {
  judul: string;
  informasi: string;
  device?: "mobile" | "other";
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  // press
  const judulPress = device === "mobile" ? pressText(judul, 3) : judul;

  return (
    <div
      className={cn(
        "p-[25px]",
        "shadow-lg",
        "rounded-[15px]",
        "border border-(--color-white)",
        "flex flex-col lg:flex-row lg:items-center gap-[15px] lg:gap-[48px] justify-between",
      )}
    >
      <Heading
        text={judulPress}
        type="heading3"
        style={["capitalize", "text-(--color-lime)"]}
      />
      <Text
        text={device === "mobile" ? pressText(informasi, 15) : informasi}
        type="medium"
        style={["text-white"]}
      />
      <div className={cn("flex justify-end")}>
        <div className={cn("flex gap-[15px]")}>
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit berita ${judul}`}
            className={cn("cursor-pointer")}
          >
            <Image src={EditIcon} alt="" width={24} height={24} />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Hapus berita ${judul}`}
            className={cn("cursor-pointer")}
          >
            <Image src={HapusIcon} alt="" width={24} height={24} />
          </button>
        </div>
      </div>
    </div>
  );
}
