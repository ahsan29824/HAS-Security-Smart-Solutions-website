// Saves a copy of the catalogue, shown on Vercel while the Laravel backend cannot be reached.
// Run `npm run snapshot` with the backend running, then commit the changed files.
import { mkdir, rm, writeFile } from "node:fs/promises";

const api = process.env.API_URL ?? "http://localhost:8000/api/v1";
const get = async (path) => {
  const res = await fetch(`${api}${path}`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`${path} answered ${res.status}`);
  return res.json();
};
const all = async (query) => {
  const items = [];
  for (let page = 1, last = 1; page <= last; page++) {
    const { data, meta } = await get(`/products?per_page=48&page=${page}${query}`);
    items.push(...data);
    last = meta.last_page;
  }
  return items;
};

const categories = (await get("/categories")).data;
const featured = new Set((await all("&featured=1")).map((p) => p.slug));
const files = new Map();
const products = [];
for (const { slug } of await all("")) {
  const { data } = await get(`/products/${slug}`);
  const images = data.images.map((url) => {
    const name = decodeURIComponent(new URL(url).pathname.split("/").pop());
    if (files.has(name) && files.get(name) !== url) throw new Error(`Two different photos are called ${name}`);
    files.set(name, url);
    return `/catalogue/${name}`;
  });
  // Prices need the backend for cart and checkout, so they never go into the copy.
  products.push({ ...data, price: null, purchasable: false, images, featured: featured.has(slug) });
}

const photos = await Promise.all([...files].map(async ([name, url]) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return [name, Buffer.from(await res.arrayBuffer())];
}));
await rm("public/catalogue", { recursive: true, force: true });
await mkdir("public/catalogue", { recursive: true });
for (const [name, bytes] of photos) await writeFile(`public/catalogue/${name}`, bytes);
await writeFile("src/data/catalog.json", `${JSON.stringify({ categories, products }, null, 1)}\n`);
console.log(`${categories.length} categories, ${products.length} products, ${files.size} photos`);
