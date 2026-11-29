import { cn } from "@/app/helper/util";
import Image from "next/image";
import { Heading } from "../headings/Heading";
import { Text } from "../headings/Text";
import EditIcon from "@/app/assets/edit.svg";
import HapusIcon from "@/app/assets/trash-2.svg";

type CardDataAkunType = {
  first_name: string;
  last_name: string;
  email: string;
  profile?: string;
  nomer: number;
  onEdit?: () => void;
  onDelete?: () => void;
};

export function CardDataAkun({
  first_name,
  last_name,
  email,
  profile = "",
  nomer,
  onEdit,
  onDelete,
}: CardDataAkunType) {
  return (
    <div
      className={cn(
        "rounded-[15px]",
        "shadow-lg",
        "px-[25px] py-[19px]",
        "flex gap-[20px] lg:gap-[50px] items-center",
        "w-[343px] lg:w-[500px] xl:w-[1231px]",
        "border-1 border-(--color-white)",
      )}
    >
      <div className={cn("hidden lg:inline-block")}>
        <Text style={["text-white"]} text={`${nomer}`} />
      </div>
      <div className={cn("relative w-[105px] h-[105px] lg:w-[50px] lg:h-[50px] shrink-0")}>
        <Image
          fill
          src={profile}
          alt={`${first_name} ${last_name}`}
          unoptimized={profile.startsWith("https://")}
          className={cn(
            "rounded-full",
            "border-1 object-cover",
            "border-(--color-lime)",
          )}
        />
      </div>
      <div
        className={cn("w-full", "flex flex-col gap-[20px] lg:gap-[0px] lg:flex-row justify-between")}
      >
        <div>
          <Heading
            type="heading3"
            text={`${first_name} ${last_name}`}
            style={["capitalize", "text-white"]}
          />
          <Text type="medium" text={email} style={["text-(--color-gray)"]} />
        </div>
        <div className={cn("flex justify-end")}>
          <div className={cn("flex gap-[10px]")}>
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Edit akun ${first_name} ${last_name}`}
              className={cn("cursor-pointer")}
            >
              <Image src={EditIcon} alt="" width={24} height={24} />
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Hapus akun ${first_name} ${last_name}`}
              className={cn("cursor-pointer")}
            >
              <Image src={HapusIcon} alt="" width={24} height={24} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
