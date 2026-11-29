"use client";

import React, { useEffect, useState } from "react";
import { Menu, Navbar, SideBar } from "./Compound";
import { cn } from "../helper/util";
import { UserAuth } from "../context/AuthContext";
import { getUser } from "../actions/get-user";
import { DataUserType } from "../types/data-type";
import { supabase } from "../supabase/supabase-client";
import { useRouter } from "next/navigation";
import { RoleGuard } from "@/app/components/auth/RoleGuard";
import { getProfilePhotoUrl } from "@/app/actions/get-profile-photo-url";

function UserBerandaLayout({ children }: { children: React.ReactNode }) {
  const auth = UserAuth();
  const idUser = auth?.user?.id;
  const isAuthLoading = auth?.isLoading;
  const setProfile = auth?.setProfile;
  const router = useRouter();

  // state
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [user, setUser] = useState<DataUserType | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  // handle logout
  async function logout() {
    const { error } = await supabase().auth.signOut();
    if (error) {
      console.log(error);
    } else {
      router.push("/user/login");
    }
  }

  useEffect(() => {
    if (isAuthLoading) return;

    let cancelled = false;
    async function dataUser() {
      setIsLoadingUser(true);
      if (!idUser) {
        setUser(null);
        setProfile?.(null);
        setIsLoadingUser(false);
        return;
      }

      try {
        const userData = await getUser(idUser);
        const photoResult = await getProfilePhotoUrl(userData.profile);
        if (!cancelled) {
          setUser(userData);
          if (photoResult.ok) {
            setProfile?.(photoResult.url);
          } else {
            console.error("Gagal memuat foto profil:", photoResult.error);
            setProfile?.(null);
          }
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Gagal memuat data akun:", error);
          setUser(null);
        }
      } finally {
        if (!cancelled) setIsLoadingUser(false);
      }
    }

    void dataUser();
    return () => {
      cancelled = true;
    };
  }, [idUser, isAuthLoading, setProfile]);

  return (
    <RoleGuard role="user" loginPath="/user/login">
    <div className={cn("flex lg:gap-[84px]")}>
      {/* Side menu mobile & tablet */}
      <div className={cn("lg:hidden")}>
        <Menu
        logout={logout}
          isOpen={isOpen}
          isClose={() => setIsOpen(false)}
          first_name={user?.first_name ?? ""}
          last_name={user?.last_name ?? ""}
          profile={auth?.profile ?? ""}
          isLoading={isLoadingUser}
        />
      </div>

      {/* Sidebar Desktop: Fixed hanya di sisi kiri */}
      <aside className={cn("hidden lg:block fixed top-0 left-0 h-screen z-40")}>
        <SideBar logout={logout} isClose={() => setIsOpen(false)} />
      </aside>

      {/* Wrapper Kanan (Navbar + Konten Utama) */}
      <div className={cn("flex-1 flex flex-col lg:ps-[300px]")}>
        {/* Navbar: Fixed di bagian atas, mulai setelah lebar sidebar */}
        <header
          className={cn("fixed top-0 right-0 left-0 lg:left-[300px] z-30")}
        >
          <Navbar
            isOpen={() => setIsOpen(true)}
            first_name={user?.first_name ?? ""}
            last_name={user?.last_name ?? ""}
            profile={auth?.profile ?? ""}
            isLoading={isLoadingUser}
          />
        </header>

        {/* Konten Utama: Diberi padding atas sesuai tinggi Navbar */}
        <main className={cn("pt-[100px] px-[25px] md:px-[45px] xl:px-[90px]")}>
          {children}
        </main>
      </div>
    </div>
    </RoleGuard>
  );
}

export default UserBerandaLayout;
