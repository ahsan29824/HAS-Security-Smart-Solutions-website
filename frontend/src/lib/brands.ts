/** The brands named in the menu, in the order the shop wants them everywhere. */
export const menuBrands = [
  { slug: "hikvision", label: "Hikvision" },
  { slug: "dahua", label: "Dahua" },
  { slug: "imou", label: "Imou" },
  { slug: "tiandy", label: "Tiandy" },
  { slug: "ezviz", label: "EZVIZ" },
  { slug: "bosch", label: "Bosch" },
];

const place = (slug: string) => {
  const at = menuBrands.findIndex((b) => b.slug === slug);
  return at < 0 ? menuBrands.length : at;
};

/** The menu brands first and in menu order, then the others as they came. */
export const inMenuOrder = <T extends { slug: string }>(brands: T[]) => [...brands].sort((a, b) => place(a.slug) - place(b.slug));
