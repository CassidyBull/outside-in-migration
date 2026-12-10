export const categories = [
  "Desks", "Chairs", "Cabinets", "Workstations", "Benches",
  "Sofas", "Bedroom", "Dining", "Tables", "Lounge",
] as const;
export type Category = (typeof categories)[number];

export type ProductRow = {
  id: string;
  name: string;
  price: number | null;
  old_price: number | null;
  description: string;
  category: string;
  images: string[];
  stock_quantity: number;
  featured: boolean;
  created_at: string;
};

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number | null;
  images: string[];
  image: string;
  stockQuantity: number;
  description: string;
  featured: boolean;
};

export type CartItem = Product & { quantity: number };

export const SITE_URL = "https://scottsfurniture.co.ke";
export const WHATSAPP_NUMBER = "254112560559";
export const PAYBILL = "247247";
export const ACCOUNT = "560559";
export const HELP_EMAIL = "help@scottfurniture.co.ke";
export const DIRECTOR_EMAIL = "director@scottfurniture.co.ke";
export const SOCIAL = {
  facebook: "https://www.facebook.com/profile.php?id=61577391937996",
  instagram: "https://www.instagram.com/scott_furniture_enteprises",
  tiktok: "https://www.tiktok.com/@scottenterprise7",
};

/** Stored image values are bucket paths; older rows may hold full URLs. */
export function imageUrl(value: string): string {
  if (!value) return "";
  if (/^(https?:|data:|\/)/.test(value)) return value;
  return `/api/public/images/${value}`;
}

export function rowToProduct(row: ProductRow): Product {
  const images = row.images.filter(Boolean).map(imageUrl);
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: row.price,
    images,
    image: images[0] ?? "",
    stockQuantity: row.stock_quantity,
    description: row.description,
    featured: row.featured,
  };
}

export const money = (n: number | null) =>
  n === null ? "Call for Price" : `KES ${n.toLocaleString("en-KE")}`;

export const stockLabel = (q: number) =>
  q === 0 ? "Out of Stock" : q <= 5 ? `Only ${q} Left` : "In Stock";

export const waLink = (message: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

export function productWhatsAppMessage(p: Pick<Product, "id" | "name" | "price">): string {
  const price = p.price === null ? "Call for Price" : `KSh ${p.price.toLocaleString("en-KE")}`;
  return `Hello Scott Furniture Enterprises, I would like to order:\n*Product:* ${p.name}\n*Price:* ${price}\n*Link:* ${SITE_URL}/product/${p.id}`;
}

export function cartTotal(items: CartItem[]): number {
  return items.reduce((s, i) => s + (i.price ?? 0) * i.quantity, 0);
}

export function orderWhatsAppMessage(
  form: { name: string; phone: string; location: string; reference: string },
  items: CartItem[],
): string {
  return [
    "Hello Scott Furniture, I would like to place an order.",
    "",
    `Name: ${form.name}`,
    `Phone: ${form.phone}`,
    `Location: ${form.location}`,
    `Items: ${items.map((i) => `${i.name} x${i.quantity}`).join(", ")}`,
    `Total: ${money(cartTotal(items))}`,
    `M-PESA reference: ${form.reference || "Pending"}`,
  ].join("\n");
}

/** Hero shows featured products with photos, else the latest 5 with photos. */
export function heroProducts(products: Product[]): Product[] {
  const withImage = products.filter((p) => p.image);
  const featured = withImage.filter((p) => p.featured);
  return (featured.length ? featured : withImage.slice(-5)).slice(0, 5);
}

export type SortKey = "featured" | "low" | "high";
export function filterProducts(products: Product[], q: string, category: string, sort: SortKey): Product[] {
  const list = products.filter(
    (p) => (category === "All" || p.category === category) && p.name.toLowerCase().includes(q.toLowerCase()),
  );
  if (sort === "low") return list.toSorted((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  if (sort === "high") return list.toSorted((a, b) => (b.price ?? -1) - (a.price ?? -1));
  return list;
}

/** Inverse of imageUrl: the value to store for a displayed image. */
export function imagePath(url: string): string {
  const prefix = "/api/public/images/";
  return url.startsWith(prefix) ? url.slice(prefix.length) : url;
}
