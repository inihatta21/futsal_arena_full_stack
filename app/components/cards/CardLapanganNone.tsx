import { cn } from "@/app/helper/util";
import { Heading } from "../headings/Heading";
import { Text } from "../headings/Text";

export function CardLapanganNone({lapangan, jam}:{lapangan: string, jam: string}) {
    return (
        <div className={cn("px-[25px] py-[13px]", "shadow-lg", "rounded-[10px]", "bg-(--color-lime)", "w-[343px]")}>
            <Heading type="heading3" text={lapangan} />
            <Text text={`Jam : ${jam}`} />
        </div>
    )
}