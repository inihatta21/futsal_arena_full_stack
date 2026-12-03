import { Title } from "@/app/components/titles/Title";
import { cn } from "@/app/helper/util";
import Image, { StaticImageData } from "next/image";
import { Heading } from "../components/headings/Heading";
import { Text } from "../components/headings/Text";
import { Input } from "../components/inputs/Input";
import { Button } from "../components/buttons/Button";
import Link from "next/link";

export function ImageLoginRegisterCom({
  image = "",
}: {
  image?: StaticImageData | string;
}) {
  return (
    <div className={cn("flex flex-col gap-[20px]")}>
      <Title />
      <div className={cn("flex justify-center lg:block")}>
        <Image
          src={image}
          alt=""
          className={cn(
            "w-[343px] h-[266px] md:w-[654px] lg:w-[437px] lg:h-[520px] xl:w-[637px] xl:h-[720px]",
            "object-cover",
            "rounded-[25px]",
            "mask-b-from-60%  lg:mask-r-from-60%",
          )}
          width={0}
          height={0}
        />
      </div>
    </div>
  );
}

export function RegisterLoginTitle({
  title,
  subTitle,
}: {
  title: string;
  subTitle: string;
}) {
  return (
    <div>
      <Heading text={title} style={["text-(--color-lime)"]} />
      <Text text={subTitle} style={["text-(--color-white)"]} />
    </div>
  );
}

export function RegisterForm({
  submitEvent,
  change,
}: {
  submitEvent: React.FormEventHandler<HTMLFormElement>;
  change: React.ChangeEventHandler<HTMLInputElement>;
}) {
  return (
    <form
      className={cn("flex flex-col gap-[17px]")}
      method="POST"
      onSubmit={submitEvent}
    >
      <div className={cn("flex flex-col gap-[17px] xl:flex-row")}>
        <Input
          change={change}
          name="first_name"
          placeholder="Masukkan Nama Depan"
          label="Nama Depan"
          subLabel="Nama depan wajib dimasukkan"
        />
        <Input
          change={change}
          name="last_name"
          placeholder="Masukkan Nama Belakang"
          label="Nama Belakang"
          subLabel="Nama belakang wajib dimasukkan"
        />
      </div>
      <div className={cn("max-w-[361px]", "flex flex-col gap-[17px]")}>
        <Input
          change={change}
          name="email"
          type="email"
          placeholder="Masukkan email"
          label="Email"
          subLabel="Email wajib dimasukkan"
        />
        <Input
          change={change}
          type="password"
          name="password"
          placeholder="Masukkan password"
          label="Password"
          subLabel="Password wajib dimasukkan"
        />
      </div>
      <Link className={cn("underline", "text-white")} href={"/user/login"}>
        Login
      </Link>
      <div>
        <Button type="submit" name="Register" />
      </div>
    </form>
  );
}

export function FormLogin({
  submitEvent,
  change,
  isAdmin = false,
  isSubmitting = false,
}: {
  isAdmin?: boolean;
  isSubmitting?: boolean;
  submitEvent: React.FormEventHandler<HTMLFormElement>;
  change: React.ChangeEventHandler<HTMLInputElement>;
}) {
  return (
    <form
      method="POST"
      onSubmit={submitEvent}
      className={cn("flex flex-col gap-[17px]", "max-w-[361px]")}
    >
      <div className={cn("flex flex-col gap-[15px]")}>
        <Input
          change={change}
          name="email"
          type="email"
          placeholder="Masukkan email"
          label="Email"
          subLabel="Email wajib dimasukkan"
          required
        />
        <Input
          change={change}
          type="password"
          name="password"
          showPasswordToggle
          placeholder="Masukkan password"
          label="Password"
          subLabel="Password wajib dimasukkan"
          required
        />
      </div>
      {isAdmin ? (
        <Link
          className={cn("w-fit underline", "text-white")}
          href={"/user/forgotPassword"}
        >
          Lupa password?
        </Link>
      ) : (
        <div className={cn("flex flex-wrap gap-[15px]")}>
          <Link
            className={cn("underline", "text-white")}
            href={"/user/register"}
          >
            Register
          </Link>
          <Link
            className={cn("underline", "text-white")}
            href={"/user/forgotPassword"}
          >
            Lupa password?
          </Link>
        </div>
      )}
      <div>
        <Button
          type="submit"
          name={isSubmitting ? "Memproses..." : "Login"}
          disabled={isSubmitting}
        />
      </div>
    </form>
  );
}
