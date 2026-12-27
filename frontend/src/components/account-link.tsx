"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Icon } from "./icons";

const subscribe = () => () => {};
const isLoggedIn = () => document.cookie.includes("has_session=1");

export function AccountLink() {
  usePathname(); // Checks again after moving between login, logout and account pages.
  const loggedIn = useSyncExternalStore(subscribe, isLoggedIn, () => false);
  return (
    <Link href={loggedIn ? "/account" : "/login"} aria-label={loggedIn ? "My account" : "Log in or register"} className="group flex items-center gap-3">
      <span className="round-icon"><Icon name="user" /></span>
      <span className="hidden text-sm leading-snug lg:block">
        <span className="block text-steel">{loggedIn ? "Welcome" : "Guest"}</span>
        <span className="block font-semibold">{loggedIn ? "My account" : "Log in"}</span>
      </span>
    </Link>
  );
}
