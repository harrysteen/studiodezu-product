"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

/**
 * Prototype login. The role picked on the login page is kept in the browser
 * (localStorage with "Keep me logged in", sessionStorage without) and decides
 * which side of the product you land in. Replace with real auth later.
 */
export type Role = "ceo" | "designer" | "developer" | "client";

export const ROLE_HOME: Record<Role, string | null> = {
  ceo: "/ceo",
  designer: "/designer/profile",
  developer: null,
  client: "/client/welcome",
};

const KEY = "dezu-role";

type Session = {
  ready: boolean;
  role: Role | null;
  login: (role: Role, remember: boolean) => void;
  logout: () => void;
};

const SessionContext = createContext<Session | null>(null);

function read(): Role | null {
  try {
    return (localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY)) as Role | null;
  } catch {
    return null;
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setRole(read());
    setReady(true);
  }, []);

  const login = useCallback((r: Role, remember: boolean) => {
    try {
      localStorage.removeItem(KEY);
      sessionStorage.removeItem(KEY);
      (remember ? localStorage : sessionStorage).setItem(KEY, r);
    } catch {}
    setRole(r);
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(KEY);
      sessionStorage.removeItem(KEY);
    } catch {}
    setRole(null);
  }, []);

  return <SessionContext.Provider value={{ ready, role, login, logout }}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const s = useContext(SessionContext);
  if (!s) throw new Error("useSession must be used inside <SessionProvider>");
  return s;
}

/** Sends anyone without the right role to the login page. */
export function RoleGate({ role, children }: { role: Role; children: ReactNode }) {
  const { ready, role: current } = useSession();
  const router = useRouter();
  const ok = current === role;
  useEffect(() => {
    if (ready && !ok) router.replace("/login");
  }, [ready, ok, router]);
  if (!ready || !ok) return null;
  return <>{children}</>;
}
