"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { createClient } from "@/lib/supabase/client";

import { AuthContextValue } from "@/types/auth";
import { User } from "@/types/user";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    let active = true;

    const syncUser = async (
      accessToken: string,
      userId: string,
      fallbackEmail?: string | null,
    ) => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/me`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!active) return;

      if (!res.ok) {
        const email = fallbackEmail || "";
        setUser({
          id: userId,
          email,
          name: null,
          displayName: email || "User",
        });
        setIsLoading(false);
        return;
      }

      const profile: { id: string; email: string; name: string | null } =
        await res.json();
      if (!active) return;

      setUser({
        id: profile.id,
        email: profile.email,
        name: profile.name,
        displayName: profile.name?.trim() || profile.email || "User",
      });
      setIsLoading(false);
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      if (session?.user) {
        setIsLoading(true);
        void syncUser(
          session.access_token,
          session.user.id,
          session.user.email,
        );
      } else {
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase.auth]);

  const logOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;

    setUser(null);
    setIsLoading(false);
  }, [supabase.auth]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isGuest: !isLoading && user === null,
      logOut,
    }),
    [user, isLoading, logOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("UseAuth must be used inside <AuthProvider>");
  }

  return ctx;
}
