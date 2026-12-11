export const categories = [
  "Sofas", "Beds", "Dining", "Wardrobes", "Office", "Tables", "TV Stands",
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

const SUPABASE_URL = (import.meta.env['VITE_SUPABASE_URL'] || process.env['VITE_SUPABASE_URL'] || process.env['SUPABASE_URL'] || '').replace(/\/+$/, '');

/** Stored image values are bucket paths; older rows may hold full URLs. */
export function imageUrl(value: string): string {
  if (!value) return "";
  if (/^(https?:|data:)/.test(value)) return value;
  if (value.startsWith("/")) return value;
  return `${SUPABASE_URL}/storage/v1/object/public/product-images/${value}`;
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

export const HERO_PRODUCT_LIMIT = 10;
export const HERO_LOGO_INTERVAL = 4;

/** Initial hero products; a shuffled selection replaces these after hydration. */
export function heroProducts(products: Product[]): Product[] {
  return products.filter((p) => p.image).slice(0, HERO_PRODUCT_LIMIT);
}

/** Pick up to ten photo-bearing products in a fresh random order. */
export function randomHeroProducts(products: Product[], random: () => number = Math.random): Product[] {
  const shuffled = products.filter((p) => p.image);
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const current = shuffled[i];
    const chosen = shuffled[j];
    if (current && chosen) {
      shuffled[i] = chosen;
      shuffled[j] = current;
    }
  }
  return shuffled.slice(0, HERO_PRODUCT_LIMIT);
}

export type HeroSlide =
  | { kind: "logo"; key: string }
  | { kind: "product"; key: string; product: Product };

/** Logo first, then another logo before each new group of four products. */
export function heroSlides(products: Product[]): HeroSlide[] {
  const slides: HeroSlide[] = [{ kind: "logo", key: "logo-start" }];
  products.slice(0, HERO_PRODUCT_LIMIT).forEach((product, index) => {
    if (index > 0 && index % HERO_LOGO_INTERVAL === 0) {
      slides.push({ kind: "logo", key: `logo-${index}` });
    }
    slides.push({ kind: "product", key: product.id, product });
  });
  return slides;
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
  const prefix = `${SUPABASE_URL}/storage/v1/object/public/product-images/`;
  return url.startsWith(prefix) ? url.slice(prefix.length) : url;
}
