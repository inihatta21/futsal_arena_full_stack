import { cn } from "@/app/helper/util";
import ImageReg from "@/app/assets/register-image.jpg";
import { ImageLoginRegisterCom } from "./Compound";
import React from "react";

function UserFormLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "px-[25px] py-[59px] md:px-[45px] lg:py-[0px] pt-[59px] xl:px-[90px]",
        "flex flex-col gap-[42px] lg:flex-row lg:justify-center lg:items-center",
        "lg:h-screen",
      )}
    >
      <div>
        <ImageLoginRegisterCom image={ImageReg} />
      </div>
      <div
        className={cn(
          "flex flex-col justify-center md:items-center",
        )}
      >
        {children}
      </div>
    </div>
  );
}

export default UserFormLayout;
