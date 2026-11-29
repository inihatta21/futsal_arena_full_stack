import { cn } from "@/app/helper/util";
import { Heading } from "../headings/Heading";
import Image from "next/image";
import EditIcon from "@/app/assets/edit.svg";
import HapusIcon from "@/app/assets/trash-2.svg";
import { Text } from "../headings/Text";

export function CardDataLapangan({
  lapangan,
  harga,
  onEdit,
  onDelete,
}: {
  lapangan: string;
  harga: number;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  return (
    <div
      className={cn(
        "w-full",
        "px-[25px] py-[16px]",
        "shadow-lg",
        "rounded-[15px]",
        "flex justify-between items-center",
        "border border-white",
      )}
    >
      <div className={cn("flex flex-col gap-[6px]")}>
        <Heading
          text={lapangan}
          type="heading3"
          style={["text-(--color-lime)"]}
        />
        <Text
          text={`Rp ${new Intl.NumberFormat("id-ID").format(harga)} / jam`}
          style={["text-white"]}
        />
      </div>
      <div className={cn("flex gap-[15px] items-center")}>
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit lapangan ${lapangan}`}
          className={cn("cursor-pointer")}
        >
          <Image src={EditIcon} alt="" width={24} height={24} />
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Hapus lapangan ${lapangan}`}
          className={cn("cursor-pointer")}
        >
          <Image src={HapusIcon} alt="" width={24} height={24} />
        </button>
      </div>
    </div>
  );
}
