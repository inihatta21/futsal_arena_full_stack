"use client";

import { cn } from "@/app/helper/util";
import Link from "next/link";

const links = [
  { label: "Beranda", href: "#beranda" },
  { label: "Tentang kami", href: "#tentang" },
  { label: "Fasilitas", href: "#fasilitas" },
  { label: "Galeri", href: "#galeri" },
];

export default function LandingNavigation() {
  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-30 bg-[#171b14] text-white",
          "border-b border-white/5",
        )}
      >
      <div
        className={cn(
          "mx-auto flex min-h-[66px] max-w-[1320px] items-center",
          "justify-between gap-[24px] px-[20px] sm:px-[34px] lg:px-[52px]",
        )}
      >
        <Link
          href="#beranda"
          aria-label="Futsal Arena - Beranda"
          className={cn(
            "shrink-0 font-inter text-[20px] font-extrabold",
            "sm:text-[22px]",
          )}
        >
          Futsal <span className={cn("italic text-(--color-lime)")}>Arena</span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className={cn(
            "hidden items-center gap-[28px] lg:flex xl:gap-[38px]",
          )}
        >
          {links.map((link, index) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-[13px] transition-colors hover:text-(--color-lime)",
                index === 0 && "text-(--color-lime)",
              )}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/user/login"
            className={cn("text-[13px] transition-colors hover:text-(--color-lime)")}
          >
            Masuk
          </Link>
          <Link
            href="/beranda/booking"
            className={cn(
              "rounded-[8px] bg-(--color-lime) px-[18px] py-[10px]",
              "text-[13px] font-semibold text-black transition-transform",
              "hover:-translate-y-0.5",
            )}
          >
            Booking sekarang <span aria-hidden="true">↗</span>
          </Link>
        </nav>

        <div className={cn("flex items-center gap-[12px] lg:hidden")}>
          <Link
            href="/user/login"
            className={cn(
              "text-[10px] transition-colors hover:text-(--color-lime)",
              "sm:text-[12px]",
            )}
          >
            Masuk
          </Link>
          <Link
            href="/beranda/booking"
            className={cn(
              "hidden rounded-[7px] bg-(--color-lime)",
              "px-[12px] py-[8px] text-[10px] font-semibold text-black",
              "sm:inline-flex sm:text-[11px]",
            )}
          >
            Booking sekarang <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>

      <div
        className={cn(
          "mx-auto max-w-[1320px] px-[20px] pb-[11px]",
          "sm:px-[34px] lg:hidden",
        )}
      >
        <nav
          aria-label="Navigasi utama mobile"
          className={cn(
            "flex items-center justify-between gap-[8px]",
            "border-t border-white/[0.08] pt-[9px]",
          )}
        >
          {links.map((link, index) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "whitespace-nowrap text-[9px] transition-colors",
                "hover:text-(--color-lime) sm:text-[11px]",
                index === 0 && "text-(--color-lime)",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      </header>
      <div aria-hidden="true" className={cn("h-[108px] lg:h-[66px]")} />
    </>
  );
}
