import "server-only";
import data from "@/data/catalog.json";
import type { Category, Filters, Paginated, Product, ProductDetail } from "./types";

type Saved = ProductDetail & { featured: boolean };
const categories = data.categories as Category[];
const products = data.products as unknown as Saved[]; // newest first, as the API sends them

const inCategory = (slug: string | null) => (slug ? products.filter((p) => p.category.slug === slug) : products);

function search(query: URLSearchParams): Paginated<Product> {
  const words = (query.get("search") ?? "").toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6);
  const brands = query.get("brand")?.split(",").filter(Boolean) ?? [];
  const found = inCategory(query.get("category")).filter((p) =>
    (brands.length === 0 || (p.brand && brands.includes(p.brand.slug))) &&
    (query.get("featured") !== "1" || p.featured) &&
    (query.get("in_stock") !== "1" || p.stock_status === "in_stock") &&
    words.every((w) => [p.name, p.sku, p.short_description, p.brand?.name, p.category.name].some((text) => text?.toLowerCase().includes(w))));
  const size = Math.min(Math.max(Number(query.get("per_page")) || 12, 1), 48);
  const page = Math.max(Math.floor(Number(query.get("page"))) || 1, 1);
  return {
    data: found.slice((page - 1) * size, page * size),
    meta: { current_page: page, last_page: Math.max(Math.ceil(found.length / size), 1), total: found.length },
  };
}

function filters(category: string | null): Filters {
  const brands = new Map<string, Filters["brands"][number]>();
  for (const { brand } of inCategory(category)) {
    if (brand) brands.set(brand.slug, { ...brand, products_count: (brands.get(brand.slug)?.products_count ?? 0) + 1 });
  }
  return { brands: [...brands.values()].sort((a, b) => a.name.localeCompare(b.name)), max_price: 0, prices: false };
}

/** Answers catalogue requests from src/data/catalog.json in the same shape as the Laravel API. */
export function fromSnapshot(path: string): unknown {
  const { pathname, searchParams } = new URL(path, "http://snapshot");
  if (pathname === "/categories") return { data: categories };
  if (pathname === "/products") return search(searchParams);
  if (pathname === "/filters") return { data: filters(searchParams.get("category")) };
  if (pathname === "/sitemap") return { data: { categories: categories.map((c) => ({ slug: c.slug })), products } };
  const [, slug, related] = pathname.match(/^\/products\/([^/]+)(\/related)?$/) ?? [];
  const product = products.find((p) => p.slug === decodeURIComponent(slug ?? ""));
  if (!product) return null;
  if (!related) return { data: product };
  const others = inCategory(product.category.slug).filter((p) => p !== product);
  return { data: [...others].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 4) };
}
