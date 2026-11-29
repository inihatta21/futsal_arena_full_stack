import { cn } from "@/app/helper/util";
import { Text } from "../headings/Text";

export function SelectJam({
  data,
  name,
  label,
  subLabel,
  change,
  disabled = false,
  value,
}: {
  name: string;
  data: { id: number; waktu: string }[];
  label: string;
  subLabel: string;
  change: React.ChangeEventHandler<HTMLSelectElement>;
  disabled?: boolean;
  value: string;
}) {
  return (
    <div className={cn("flex flex-col gap-[5px]")}>
      <Text text={label} style={["font-bold", "text-white"]} />
      <select
        value={value}
        name={name}
        onChange={change}
        disabled={disabled}
        required
        className={cn(
          "px-[25px] py-[13px]",
          "rounded-[10px]",
          "border-4 border-(--color-lime)",
          "w-full",
          "bg-(--color-white)",
        )}
      >
        <option value={""} disabled>
          {disabled ? "Pilih lapangan dengan jadwal aktif" : "Pilih waktu"}
        </option>
        {data.map((item) => {
          return (
            <option key={item.id} value={`${item.id}`}>
              {item.waktu}
            </option>
          );
        })}
      </select>
      <Text text={subLabel} type="medium" style={["text-(--color-gray)"]} />
    </div>
  );
}

export function SelectWaktu({
  name,
  data,
  label,
  subLabel,
  change,
  value,
}: {
  name: string;
  data: number[];
  label: string;
  subLabel: string;
  change: React.ChangeEventHandler<HTMLSelectElement>;
  value: string;
}) {
  return (
    <div className={cn("flex flex-col gap-[5px]")}>
      <Text text={label} style={["font-bold", "text-white"]} />
      <select
        value={value}
        name={name}
        onChange={change}
        required
        className={cn(
          "px-[25px] py-[13px]",
          "rounded-[10px]",
          "border-4 border-(--color-lime)",
          "w-full",
          "bg-(--color-white)",
        )}
      >
        <option value={""} disabled  hidden>
          0
        </option>
        {data.map((item, index) => {
          return (
            <option key={index} value={`${item}`}>
              {item}
            </option>
          );
        })}
      </select>
      <Text text={subLabel} type="medium" style={["text-(--color-gray)"]} />
    </div>
  );
}

export function SelectLapangan({
  name,
  data,
  label,
  subLabel,
  change,
  value,
}: {
  name: string;
  data: { id: number; nama_lapangan: string }[];
  label: string;
  subLabel: string;
  change: React.ChangeEventHandler<HTMLSelectElement>;
  value: string;
}) {
  return (
    <div className={cn("flex flex-col gap-[5px]")}>
      <Text text={label} style={["font-bold", "text-white"]} />
      <select
        value={value}
        name={name}
        onChange={change}
        required
        className={cn(
          "px-[25px] py-[13px]",
          "rounded-[10px]",
          "border-4 border-(--color-lime)",
          "w-full",
          "bg-(--color-white)",
        )}
      >
        <option value={""} disabled hidden>
          Pilih lapangan
        </option>
        {data.map((item, index) => {
          return (
            <option key={index} value={`${item.id}`}>
              {item.nama_lapangan}
            </option>
          );
        })}
      </select>
      <Text text={subLabel} type="medium" style={["text-(--color-gray)"]} />
    </div>
  );
}
