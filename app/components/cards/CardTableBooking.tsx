import { cn } from "@/app/helper/util";
import { Heading } from "../headings/Heading";
import { Text } from "../headings/Text";

type CardTableBookingType = {
  user: string;
  lapangan: string;
  jam: string;
  waktu: string;
};

export function CardTableBooking({
  user,
  lapangan,
  jam,
  waktu,
}: CardTableBookingType) {
  return (
    <div
      className={cn(
        "p-[25px]",
        "max-w-[335px]",
        "shadow-lg",
        "rounded-[15px]",
        "flex",
        "border-1 border-(--color-white)",
      )}
    >
      <div className={cn("flex flex-col gap-[7px]", "pe-[40px]")}>
        <Heading
          text={user}
          type="heading3"
          style={["text-(--color-white)", "capitalize"]}
        />
        <Text style={["text-(--color-white)"]} text={`Jam : ${jam}`} />
        <Text style={["text-(--color-white)"]} text={`Waktu : ${waktu}`} />
      </div>
      <div>
        <Text
          text={lapangan}
          type="medium"
          style={[
            "px-[16px] py-[4px]",
            "bg-(--color-lime)",
            "rounded-[5px]",
            "capitalize",
          ]}
        />
      </div>
    </div>
  );
}
