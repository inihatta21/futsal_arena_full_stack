"use client";

import { cn } from "@/app/helper/util";

export default function HeroExploreLink() {
  function scrollToAbout(event: React.MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    document.getElementById("tentang")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <a
      href="#tentang"
      onClick={scrollToAbout}
      className={cn(
        "px-[8px] py-[10px] text-[13px] text-white",
        "transition-colors hover:text-(--color-lime)",
      )}
    >
      Jelajahi arena <span aria-hidden="true">↓</span>
    </a>
  );
}
