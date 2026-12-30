"use client";

import { useEffect } from "react";
import { useSession } from "@/lib/session";

/** Landing on /logout always ends the session, however you got there. */
export function ClearSession() {
  const { logout } = useSession();
  useEffect(() => logout(), [logout]);
  return null;
}
