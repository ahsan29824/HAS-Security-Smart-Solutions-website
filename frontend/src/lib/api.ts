import "server-only";
import { fromSnapshot } from "./snapshot";
import type { Category, Filters, Paginated, Product, ProductDetail } from "./types";

export const API_URL = process.env.BACKEND_API ?? "http://localhost:8000/api/v1";
export const CATALOG_TAG = "catalog";

/** Catalogue reads are cached for a minute and cleared at once when the owner saves in /admin. */
async function catalog<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 60, tags: [CATALOG_TAG] },
      signal: AbortSignal.timeout(10_000),
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Catalogue request ${path} failed with status ${res.status}`);
    return await res.json();
  } catch (error) {
    // On Vercel the shop stays open with the saved catalogue while the backend is away.
    if (!process.env.USE_SAVED_CATALOGUE) throw error;
    console.error(error);
    return fromSnapshot(path) as T | null;
  }
}

const list = async <T>(path: string) => (await catalog<{ data: T[] }>(path))?.data ?? [];

export const getCategories = () => list<Category>("/categories");
export const getFeatured = () => list<Product>("/products?featured=1&per_page=8");
export const getRelated = (slug: string) => list<Product>(`/products/${encodeURIComponent(slug)}/related`);

export const getProduct = async (slug: string) =>
  (await catalog<{ data: ProductDetail }>(`/products/${encodeURIComponent(slug)}`))?.data ?? null;

export const getFilters = async (category?: string) =>
  (await catalog<{ data: Filters }>(`/filters${category ? `?category=${encodeURIComponent(category)}` : ""}`))!.data;

/** The owner can hide prices under Settings in /admin. Cart and checkout are then closed too. */
export const pricesShown = async () => (await getFilters()).prices === true;

export const getProducts = async (query: URLSearchParams) => (await catalog<Paginated<Product>>(`/products?${query}`))!;

export const getSitemapEntries = async () =>
  (await catalog<{ data: Record<"categories" | "products", { slug: string; updated_at: string }[]> }>("/sitemap"))!.data;
