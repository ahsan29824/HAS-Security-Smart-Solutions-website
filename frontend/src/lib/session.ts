import "server-only";
import { cookies } from "next/headers";
import { API_URL } from "./api";

export const TOKEN_COOKIE = "has_token";
/** Readable by the browser, holds no secret. It only tells the header to say "My account". */
export const MARKER_COOKIE = "has_session";

/** Per-customer data. Never cached. Returns null when logged out or the login has expired. */
export async function customerFetch<T>(path: string): Promise<T | null> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) return null;
  const res = await fetch(`${API_URL}${path}`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`Account request failed with status ${res.status}`);
  return (await res.json()).data;
}
