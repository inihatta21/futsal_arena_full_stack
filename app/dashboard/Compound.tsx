import { Title } from "@/app/components/titles/Title";
import { cn } from "@/app/helper/util";
import Image from "next/image";
import CloseIcon from "@/app/assets/x.svg";
import { Heading } from "../components/headings/Heading";
import Link from "next/link";
import { Button } from "../components/buttons/Button";
import { Text } from "../components/headings/Text";
import { LoadingIndicator } from "../components/feedback/LoadingIndicator";

export function LinkIcon({
  icon,
  name,
  navigate,
  isClose,
}: {
  icon: string;
  name: string;
  navigate: string;
  isClose?: () => void;
}) {
  return (
    <div className={cn("text-white", "flex items-center gap-[15px]")}>
      <Image src={icon} alt={name} width={23} height={23} />
      <Link onClick={isClose} href={navigate}>
        {name}
      </Link>
    </div>
  );
}

export function UserProfile({
  first_name,
  last_name,
  profile,
  isLoading = false,
}: {
  first_name: string;
  last_name: string;
  profile?: string;
  isLoading?: boolean;
}) {
  return (
    <div className={cn("flex gap-[15px] items-center")}>
      <Image
        src={profile || "/user.png"}
        alt="profile"
        width={40}
        height={40}
        className={cn(
          "rounded-full",
          "object-cover",
          "border-1 border-(--color-lime)",
        )}
      />
      {isLoading ? (
        <LoadingIndicator label="Memuat profil..." />
      ) : (
        <Heading
          style={["text-white"]}
          type="heading2"
          text={`${first_name} ${last_name}`}
        />
      )}
    </div>
  );
}

export function MenuDashboard({
  first_name,
  last_name,
  profile = "",
  isOpen = false,
  isClose,
  logout,
  isLoading = false,
}: {
  first_name: string;
  last_name: string;
  profile?: string;
  isOpen?: boolean;
  isClose?: () => void;
  logout?: () => void;
  isLoading?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between",
        "px-[25px] py-[20px] md:px-[45px]",
        "bg-black",
        "w-full h-screen",
        "fixed z-100",

        // transisi
        "transition-transform duration-300 ease-in-out",
        isOpen ? "translate-x-0" : "translate-x-full",
      )}
    >
      <div className={cn("flex flex-col gap-[40px]")}>
        <div className={cn("flex justify-between")}>
          <Title type="medium" />
          <Image
            onClick={isClose}
            src={CloseIcon}
            alt="close"
            width={24}
            height={24}
          />
        </div>
        <UserProfile
          profile={profile}
          last_name={last_name}
          first_name={first_name}
          isLoading={isLoading}
        />
        <div className={cn("flex flex-col gap-[35px]")}>
          <LinkIcon
            isClose={isClose}
            navigate="/dashboard"
            icon="/home.svg"
            name="Dashboard"
          />
          <LinkIcon
            isClose={isClose}
            navigate="/dashboard/akun"
            icon="/user.svg"
            name="Data Akun"
          />
          <LinkIcon
            isClose={isClose}
            navigate="/dashboard/booking"
            icon="/shopping-cart.svg"
            name="Data Booking"
          />
          <LinkIcon
            isClose={isClose}
            navigate="/dashboard/berita"
            icon="/file-text.svg"
            name="Data Berita"
          />
          <LinkIcon
            isClose={isClose}
            navigate="/dashboard/lapangan"
            icon="/file-text.svg"
            name="Data Lapangan"
          />
          <LinkIcon
            isClose={isClose}
            navigate="/dashboard/operasional"
            icon="/file-text.svg"
            name="Data Operasional"
          />
          <LinkIcon
            isClose={isClose}
            navigate="/dashboard/pembayaran"
            icon="/file-text.svg"
            name="Data Pembayaran"
          />
        </div>
        <div>
          <Button event={logout} name="Logout" />
        </div>
      </div>
      <div className={cn("flex gap-[15px] items-center")}>
        <Image src={"/whatsapp.png"} alt="bantuan" width={24} height={24} />
        <Text
          style={["text-(--color-white)"]}
          type="mini"
          text="Bantuan : 08973643744"
        />
      </div>
    </div>
  );
}

export function NavbarDashboard({
  first_name,
  last_name,
  profile = "",
  isOpen,
  isLoading = false,
}: {
  first_name: string;
  last_name: string;
  profile?: string;
  isOpen: () => void;
  isLoading?: boolean;
}) {
  return (
    <nav
      className={cn(
        "bg-(--color-black-sec)",
        "px-[25px] py-[10px] md:py-[10px] md:px-[45px]",
        "w-screen",
      )}
    >
      <div className={cn("flex justify-between items-center")}>
        <div className={cn("lg:hidden")}>
          <Title type="medium" />
        </div>
        <div className={cn("lg:hidden")}>
          <Image
            onClick={isOpen}
            src={"/menu.svg"}
            alt="menu"
            width={24}
            height={24}
          />
        </div>
      </div>
      <div
        className={cn(
          "hidden lg:flex items-center lg:pe-[320px] xl:pe-[390px] justify-end",
        )}
      >
        <UserProfile
          first_name={first_name}
          last_name={last_name}
          profile={profile}
          isLoading={isLoading}
        />
      </div>
    </nav>
  );
}

export function SideBarDashboard({
  isClose,
  logout,
}: {
  isClose?: () => void;
  logout?: () => void;
}) {
  return (
    <div
      className={cn(
        "border-e-1 border-gray-400",
        "py-[50px] px-[90px]",
        "flex flex-col justify-between",
        "h-screen",
      )}
    >
      <div className={cn("flex flex-col gap-[50px]")}>
        <Title type="medium" />
        <div className={cn("flex flex-col gap-[50px]")}>
          <LinkIcon
            isClose={isClose}
            navigate="/dashboard"
            icon="/home.svg"
            name="Dashboard"
          />
          <LinkIcon
            isClose={isClose}
            navigate="/dashboard/akun"
            icon="/user.svg"
            name="Data Akun"
          />
          <LinkIcon
            isClose={isClose}
            navigate="/dashboard/booking"
            icon="/shopping-cart.svg"
            name="Data Booking"
          />
          <LinkIcon
            isClose={isClose}
            navigate="/dashboard/berita"
            icon="/file-text.svg"
            name="Data Berita"
          />
          <LinkIcon
            isClose={isClose}
            navigate="/dashboard/lapangan"
            icon="/file-text.svg"
            name="Data Lapangan"
          />
          <LinkIcon
            isClose={isClose}
            navigate="/dashboard/operasional"
            icon="/file-text.svg"
            name="Data Operasional"
          />
          <LinkIcon
            isClose={isClose}
            navigate="/dashboard/pembayaran"
            icon="/file-text.svg"
            name="Data Pembayaran"
          />
        </div>
        <div>
          <Button event={logout} name="Logout" />
        </div>
      </div>
      <div className={cn("flex gap-[15px] items-center")}>
        <Image src={"/whatsapp.png"} alt="bantuan" width={24} height={24} />
        <Text
          style={["text-(--color-white)"]}
          type="mini"
          text="Bantuan : 08973643744"
        />
      </div>
    </div>
  );
}
