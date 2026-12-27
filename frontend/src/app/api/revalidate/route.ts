import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/api";

/** Called by Laravel after the owner saves a product, category or brand. */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${secret}`);
  if (!secret || given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
    return Response.json({ message: "Forbidden" }, { status: 403 });
  }
  revalidateTag(CATALOG_TAG, { expire: 0 });
  return Response.json({ refreshed: true });
}
