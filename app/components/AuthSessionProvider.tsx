"use client";

import type { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
import { INSIGHT_AUTH_BASE_PATH } from "@/lib/base-path";

/** Wraps the app tree in NextAuth SessionProvider configured for JP-Insight's subpath. */
export function AuthSessionProvider({ children }: { children: ReactNode }) {
  return <SessionProvider basePath={INSIGHT_AUTH_BASE_PATH}>{children}</SessionProvider>;
}
