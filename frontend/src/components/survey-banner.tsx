"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const QUIET = ["/contact", "/cart", "/checkout", "/order", "/login", "/register", "/forgot-password", "/reset-password", "/account"];

/** Leaves the survey banner off pages where the visitor is already booking, buying or logging in. */
export function SurveyBanner({ children }: { children: ReactNode }) {
  const path = usePathname();
  return QUIET.some((p) => path === p || path.startsWith(`${p}/`)) ? null : children;
}
