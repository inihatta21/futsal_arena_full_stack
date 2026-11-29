"use client";

import { LoadingIndicator } from "@/app/components/feedback/LoadingIndicator";
import { UserAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export type AppRole = "user" | "admin" | "owner";

export function hasAppRole(
  user: NonNullable<ReturnType<typeof UserAuth>>["user"],
  role: AppRole,
) {
  if (!user) return false;

  const trustedRole = user.app_metadata?.role;
  if (role === "admin" || role === "owner") {
    return trustedRole === role;
  }

  return trustedRole !== "admin" && trustedRole !== "owner";
}

export function RoleGuard({
  role,
  loginPath,
  children,
}: {
  role: AppRole;
  loginPath: string;
  children: React.ReactNode;
}) {
  const auth = UserAuth();
  const router = useRouter();
  const allowed = hasAppRole(auth?.user ?? null, role);

  useEffect(() => {
    if (!auth?.isLoading && !allowed) {
      router.replace(loginPath);
    }
  }, [auth?.isLoading, allowed, loginPath, router]);

  if (auth?.isLoading || !allowed) {
    return <LoadingIndicator label="Memeriksa akses..." />;
  }

  return children;
}
