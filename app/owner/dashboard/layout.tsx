"use client";

import { Text } from "@/app/components/headings/Text";
import { Title } from "@/app/components/titles/Title";
import { Button } from "@/app/components/buttons/Button";
import { RoleGuard } from "@/app/components/auth/RoleGuard";
import { cn } from "@/app/helper/util";
import { supabase } from "@/app/supabase/supabase-client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

function OwnerNavigation({
  onNavigate,
  onLogout,
  isLoggingOut,
}: {
  onNavigate?: () => void;
  onLogout: () => void;
  isLoggingOut: boolean;
}) {
  return (
    <div className={cn("flex flex-col gap-[50px]")}>
      <Link
        href="/owner/dashboard"
        onClick={onNavigate}
        aria-current="page"
        className={cn("flex items-center gap-[15px] text-white")}
      >
        <Image src="/home.svg" alt="" width={23} height={23} />
        <span>Beranda</span>
      </Link>
      <div>
        <Button
          event={onLogout}
          name={isLoggingOut ? "Keluar..." : "Logout"}
          disabled={isLoggingOut}
          className="text-black"
        />
      </div>
    </div>
  );
}

export default function OwnerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  async function handleLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setLogoutError(null);
    try {
      const { error } = await supabase().auth.signOut();
      if (error) throw error;

      router.replace("/owner/login");
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Logout gagal. Silakan coba kembali.",
      );
      setIsLoggingOut(false);
    }
  }

  return (
    <RoleGuard role="owner" loginPath="/owner/login">
    <div className={cn("min-h-screen bg-(--color-black-sec) text-white")}>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden w-[300px]",
          "border-r border-gray-400 bg-(--color-black-sec)",
          "flex-col justify-between px-[45px] py-[50px] lg:flex",
        )}
      >
        <div className={cn("flex flex-col gap-[50px]")}>
          <Title type="medium" />
          <OwnerNavigation
            onLogout={handleLogout}
            isLoggingOut={isLoggingOut}
          />
        </div>
        <div className={cn("flex items-center gap-[15px]")}>
          <Image src="/whatsapp.png" alt="" width={24} height={24} />
          <Text
            style={["text-(--color-white)"]}
            type="mini"
            text="Bantuan : 08973643744"
          />
        </div>
      </aside>

      <header
        className={cn(
          "sticky top-0 z-20 flex items-center justify-between",
          "border-b border-white/15 bg-[#111111] px-[20px] py-[14px]",
          "lg:hidden",
        )}
      >
        <Title type="medium" />
        <button
          type="button"
          aria-label={isMenuOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
          className={cn(
            "rounded-[8px] border border-white/30 p-[8px]",
            "text-white hover:border-(--color-lime)",
          )}
        >
          <span className={cn("block h-[2px] w-[22px] bg-current")} />
          <span className={cn("my-[5px] block h-[2px] w-[22px] bg-current")} />
          <span className={cn("block h-[2px] w-[22px] bg-current")} />
        </button>
      </header>

      {isMenuOpen && (
        <div className={cn("fixed inset-0 z-40 lg:hidden")}>
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setIsMenuOpen(false)}
            className={cn("absolute inset-0 h-full w-full bg-black/70")}
          />
          <aside
            aria-label="Menu owner"
            className={cn(
              "absolute inset-y-0 right-0 flex w-[min(82vw,320px)] flex-col",
              "justify-between border-l border-gray-400",
              "bg-(--color-black-sec) px-[25px] py-[28px]",
            )}
          >
            <div>
              <div className={cn("mb-[28px] flex items-center justify-between")}>
                <Title type="medium" />
                <button
                  type="button"
                  aria-label="Tutup menu"
                  onClick={() => setIsMenuOpen(false)}
                  className={cn("p-[6px] text-[24px] leading-none text-white")}
                >
                  ×
                </button>
              </div>
              <OwnerNavigation
                onNavigate={() => setIsMenuOpen(false)}
                onLogout={() => {
                  setIsMenuOpen(false);
                  void handleLogout();
                }}
                isLoggingOut={isLoggingOut}
              />
            </div>
            <div className={cn("flex items-center gap-[12px]")}>
              <Image src="/whatsapp.png" alt="" width={24} height={24} />
              <Text
                style={["text-(--color-white)"]}
                type="mini"
                text="Bantuan : 08973643744"
              />
            </div>
          </aside>
        </div>
      )}

      <main
        className={cn(
          "min-w-0 px-[18px] py-[24px] sm:px-[28px] sm:py-[32px]",
          "lg:ml-[300px] lg:px-[45px] lg:py-[42px] xl:px-[60px]",
        )}
      >
        {logoutError && (
          <div
            role="alert"
            className={cn(
              "mb-[20px] rounded-[10px] border border-red-500",
              "bg-red-200 px-[16px] py-[12px] text-red-800",
            )}
          >
            <Text text={`Gagal logout: ${logoutError}`} />
          </div>
        )}
        {children}
      </main>
    </div>
    </RoleGuard>
  );
}
