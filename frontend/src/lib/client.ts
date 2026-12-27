export type Result<T> = { ok: true; data: T } | { ok: false; message: string; errors: Record<string, string> };

const OFFLINE = "We could not reach the server. Check your internet and try again.";

/** Browser calls to our own server, which passes them on to Laravel. */
export async function send<T = unknown>(method: "GET" | "POST" | "PUT", path: string, body?: unknown): Promise<Result<T>> {
  try {
    const res = await fetch(`/api/store${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = res.status === 204 ? {} : await res.json();
    if (res.ok) return { ok: true, data: (json.data ?? json) as T };
    const errors = Object.fromEntries(
      Object.entries((json.errors ?? {}) as Record<string, string[]>).map(([key, list]) => [key, list[0]]),
    );
    if (res.status === 429) return { ok: false, message: "Too many tries. Wait a minute, then try again.", errors: {} };
    if (res.status === 422) return { ok: false, message: Object.values(errors)[0] ?? "Check the form and try again.", errors };
    return { ok: false, message: res.status === 401 ? "Your login has expired. Log in again." : OFFLINE, errors };
  } catch {
    return { ok: false, message: OFFLINE, errors: {} };
  }
}
