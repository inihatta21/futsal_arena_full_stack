import { cn } from "@/app/helper/util";
import { Text } from "../headings/Text";

export function Input({
  placeholder,
  name,
  type = "text",
  change = undefined,
  label = "",
  subLabel = "",
  value,
  required = false,
}: {
  placeholder: string;
  name: string;
  type?: string;
  change?: React.ChangeEventHandler<HTMLInputElement>;
  label?: string;
  subLabel?: string;
  value?: string;
  required?: boolean;
}) {
  return (
    <div className={cn("flex flex-col gap-[5px]")}>
      <Text text={label} style={["font-bold", "text-white"]} />
      <input
        className={cn(
          "px-[25px] py-[13px]",
          "rounded-[10px]",
          "border-4 border-(--color-lime)",
          "w-full",
          "bg-(--color-white)",
        )}
        placeholder={placeholder}
        name={name}
        id={name}
        type={type}
        onChange={change}
        value={value}
        required={required}
      />
      <Text text={subLabel} type="medium" style={["text-(--color-gray)"]} />
    </div>
  );
}
