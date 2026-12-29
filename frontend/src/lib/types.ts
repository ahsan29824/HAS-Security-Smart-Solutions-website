export type Category = {
  id: number; name: string; slug: string; icon: string;
  short_description: string | null; description: string | null; includes: string[]; products_count: number;
};
export type Product = {
  id: number; name: string; slug: string; sku: string | null; short_description: string | null;
  price: number | null; stock_status: "in_stock" | "on_order" | "out_of_stock"; purchasable: boolean; images: string[];
  brand: { name: string; slug: string } | null; category: { name: string; slug: string; icon: string };
};
export type ProductDetail = Product & {
  description: string; specifications: Record<string, string>;
  meta_title: string | null; meta_description: string | null; updated_at: string;
};
export type Paginated<T> = { data: T[]; meta: { current_page: number; last_page: number; total: number } };
export type Filters = { brands: { name: string; slug: string; products_count: number }[]; max_price: number; prices: boolean };
export type OrderStatus = "pending" | "confirmed" | "dispatched" | "completed" | "cancelled";
export type Order = {
  number: string; token: string; status: OrderStatus; payment_method: "cod" | "bank_transfer" | "quote"; payment_label: string;
  customer_name: string; phone: string; address: string; city: string; total: number; created_at: string;
  items: { name: string; unit_price: number; quantity: number; line_total: number }[]; bank_details?: string | null;
};
export type Customer = { name: string; email: string; phone: string; address: string | null; city: string | null };
