import { cn, convertToRupiah } from "@/app/helper/util";
import { Text } from "../headings/Text";
import { ButtonLongMini } from "../buttons/ButtonLongMini";

export function CardDataLaporan({
  booking,
  hasil,
}: {
  booking: number;
  hasil: number;
}) {
  return (
    <div className={cn("rounded-[15px]", "shadow-lg", "w-[343px]")}>
      <div className={cn("flex")}>
        <div className={cn("p-[25px]", "border-e-1 border-(--color-lime)", "flex flex-col gap-[15px]")}>
          <Text text="Pembookingan" style={["font-bold"]} />
          <Text text="Penghasilan" style={["font-bold"]} />
        </div>
        <div className={cn("p-[25px]", "flex flex-col gap-[15px]")}>
          <Text text={`${booking}`} />
          <Text text={convertToRupiah(hasil)} />
        </div>
      </div>
      <div className={cn("p-[25px]", "border-t-1 border-(--color-lime)")}>
        <ButtonLongMini name="Download" />
      </div>
    </div>
  );
}
