import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { API_URL } from "@/lib/api";
import { MARKER_COOKIE, TOKEN_COOKIE } from "@/lib/session";
import { noBackend } from "@/lib/site";
import { fromSnapshot } from "@/lib/snapshot";

// Only what the browser needs. Everything else in the API stays unreachable from here.
const ALLOWED = [
  "GET products", "POST cart", "POST orders", "POST inquiries",
  "POST auth/register", "POST auth/login", "POST auth/logout",
  "POST auth/forgot-password", "POST auth/reset-password", "GET auth/me", "PUT auth/me",
];

const THIRTY_DAYS = 60 * 60 * 24 * 30;

async function handler(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join("/");
  if (!ALLOWED.includes(`${request.method} ${path}`)) return NextResponse.json({ message: "Not found" }, { status: 404 });
  if (noBackend) {
    return path === "products"
      ? NextResponse.json(fromSnapshot(`/products${request.nextUrl.search}`))
      : NextResponse.json({ message: "Service unavailable" }, { status: 503 });
  }

  // Browsers cannot send JSON from another website without permission, so this blocks forged form posts.
  const hasBody = Number(request.headers.get("content-length") ?? 0) > 0;
  if (hasBody && !request.headers.get("content-type")?.startsWith("application/json")) {
    return NextResponse.json({ message: "JSON only" }, { status: 415 });
  }

  const jar = await cookies();
  const token = jar.get(TOKEN_COOKIE)?.value;
  const headers = new Headers({ Accept: "application/json" });
  if (hasBody) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  // Laravel limits repeated tries per visitor, so it needs the visitor's address and not this server's.
  const ip = request.headers.get("x-forwarded-for");
  if (ip) headers.set("X-Forwarded-For", ip);

  let upstream: Response;
  try {
    upstream = await fetch(`${API_URL}/${path}${request.nextUrl.search}`, {
      method: request.method,
      headers,
      body: hasBody ? await request.text() : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    return NextResponse.json({ message: "Service unavailable" }, { status: 502 });
  }

  const body = upstream.status === 204 ? null : await upstream.json().catch(() => ({ message: "Unexpected answer" }));
  const options = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };

  if (upstream.ok && body?.token && (path === "auth/login" || path === "auth/register")) {
    jar.set(TOKEN_COOKIE, body.token, { ...options, maxAge: THIRTY_DAYS });
    jar.set(MARKER_COOKIE, "1", { ...options, httpOnly: false, maxAge: THIRTY_DAYS });
    delete body.token;
  } else if (path === "auth/logout" || (upstream.status === 401 && token)) {
    jar.delete(TOKEN_COOKIE);
    jar.delete(MARKER_COOKIE);
  }

  if (path === "auth/logout") return new NextResponse(null, { status: 204 });
  return body === null ? new NextResponse(null, { status: 204 }) : NextResponse.json(body, { status: upstream.status });
}

export { handler as GET, handler as POST, handler as PUT };
