"use client";

import { UserAuth } from "@/app/context/AuthContext";
import { ProfileUpdateForm, ProfileUserDetail } from "./Compound";
import { useEffect, useState } from "react";
import { getUser, updateUser } from "@/app/actions/get-user";
import { cn } from "@/app/helper/util";
import { BeritaCom } from "../Compound";
import { alertError, alertSuccess } from "@/app/components/alert/alert";
import { Text } from "@/app/components/headings/Text";
import { LoadingIndicator } from "@/app/components/feedback/LoadingIndicator";
import { getProfilePhotoUrl } from "@/app/actions/get-profile-photo-url";

function ProfileUser() {
  // auth
  const auth = UserAuth();
  const authUid = auth?.user?.id;
  const isAuthLoading = auth?.isLoading;
  const setProfile = auth?.setProfile;

  // data user
  const [user, setUser] = useState({
    email: "",
    first_name: "",
    last_name: "",
    profile: "",
  });

  // form data
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
  });

  // ui state
  const [error, setError] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  // ── handlers ──────────────────────────────────────────────
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!authUid || isSaving) {
      if (!authUid) {
        await alertError(
          "Gagal menyimpan profil",
          "Sesi pengguna tidak ditemukan. Silakan login kembali.",
        );
      }
      return;
    }

    setIsSaving(true);
    try {
      const update = await updateUser(authUid, formData);
      if (!update.status) {
        setError(true);
        await alertError(
          "Gagal menyimpan profil",
          update.message ?? "Perubahan profil tidak berhasil disimpan.",
        );
      } else {
        setError(false);
        setUser((current) => ({ ...current, ...formData }));
        await alertSuccess("Berhasil", "Data profil berhasil diperbarui.");
      }
    } catch (err) {
      setError(true);
      await alertError(
        "Gagal menyimpan profil",
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  /** Called by ProfileUserDetail after a successful photo upload */
  function handlePhotoUpdated(url: string) {
    setUser((current) => ({ ...current, profile: url }));
    setProfile?.(url);
  }

  // ── load profile ─────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    async function getProfileData() {
      if (isAuthLoading) return;
      setIsLoadingProfile(true);
      try {
        if (!authUid) return;
        const userData = await getUser(authUid);
        const photoResult = await getProfilePhotoUrl(userData.profile);
        if (!cancelled) {
          setFormData({
            first_name: userData.first_name ?? "",
            last_name: userData.last_name ?? "",
          });
          setUser({
            email:
              "email" in userData && typeof userData.email === "string"
                ? userData.email
                : "",
            first_name: userData.first_name,
            last_name: userData.last_name,
            profile: photoResult.ok ? photoResult.url ?? "" : "",
          });
          if (photoResult.ok) {
            setProfile?.(photoResult.url);
          } else {
            console.error("Gagal memuat foto profil:", photoResult.error);
            setProfile?.(null);
          }
        }
      } catch (err) {
        if (!cancelled) {
          await alertError(
            "Gagal memuat profil",
            err instanceof Error ? err.message : "Terjadi kesalahan.",
          );
        }
      } finally {
        if (!cancelled && !isAuthLoading) setIsLoadingProfile(false);
      }
    }

    void getProfileData();
    return () => {
      cancelled = true;
    };
  }, [authUid, isAuthLoading, setProfile]);

  // ── render ─────────────────────────────────────────────────
  return (
    <div
      className={cn(
        "flex gap-[25px] lg:gap-[0px] flex-col lg:flex-row lg:justify-between",
      )}
    >
      <div className={cn("flex flex-col gap-[20px]")}>
        {/* Profile card */}
        {isLoadingProfile ? (
          <LoadingIndicator label="Memuat profil..." />
        ) : (
          <ProfileUserDetail
            email={user.email}
            first_name={user.first_name}
            last_name={user.last_name}
            profile={user.profile}
            authUid={authUid}
            onPhotoUpdated={handlePhotoUpdated}
          />
        )}

        {error && (
          <div>
            <Text
              text="Masukkan data yang sesuai!"
              style={[
                "bg-red-200",
                "rounded-[10px]",
                "px-[25px] py-[15px]",
                "border-2 border-red-500",
                "text-red-500",
              ]}
            />
          </div>
        )}

        {/* Update name form */}
        {isLoadingProfile ? (
          <LoadingIndicator label="Memuat formulir profil..." />
        ) : (
          <ProfileUpdateForm
            submit={handleSubmit}
            change={handleChange}
            values={formData}
            isSaving={isSaving}
          />
        )}
      </div>

      {/* Berita */}
      <div className={cn("flex flex-col gap-[15px]")}>
        <BeritaCom />
      </div>
    </div>
  );
}

export default ProfileUser;
