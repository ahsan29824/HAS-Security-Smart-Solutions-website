/** A brand gets its own page in Google once it has enough products to be worth opening. */
export const hasBrandPage = (brand: { products_count: number }) => brand.products_count >= 3;
