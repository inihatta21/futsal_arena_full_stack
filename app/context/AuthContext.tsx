"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../supabase/supabase-client";

const AuthContext = createContext<{
  user: User | null;
  profile: string | null;
  setProfile: (profile: string | null) => void;
  isLoading: boolean;
} | null>(null);

export function AuthContextProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    supabase()
      .auth.getSession()
      .then(
        ({
        data: { session },
        error,
        }) => {
          if (error) throw error;
          if (active) {
            setUser(session?.user ?? null);
            if (!session?.user) setProfile(null);
          }
        },
      )
      .catch((error: unknown) => {
        console.error("Gagal memuat sesi pengguna:", error);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    const {
      data: { subscription },
    } = supabase().auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (!session?.user) setProfile(null);
      setIsLoading(false);

      if (event === "PASSWORD_RECOVERY" && session?.user) {
        const resetPath =
          session.user.app_metadata?.role === "owner"
            ? "/owner/resetPassword"
            : "/user/resetPassword";

        if (window.location.pathname !== resetPath) {
          window.location.replace(resetPath);
        }
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, setProfile, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function UserAuth() {
  return useContext(AuthContext);
}