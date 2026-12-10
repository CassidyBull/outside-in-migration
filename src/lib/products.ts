import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { rowToProduct, type Product } from "./store";

const CACHE_KEY = "scott_products_cache";

/** Products saved in this browser from the last visit; empty on the server. */
export function readProductCache(): Product[] | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!Array.isArray(parsed)) return undefined;
    const list = parsed.filter(isCachedProduct);
    return list.length ? list : undefined;
  } catch {
    return undefined;
  }
}

function writeProductCache(products: Product[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(products));
  } catch {
    // storage full or blocked: the catalog still works without the cache
  }
}

export const productsQuery = queryOptions({
  queryKey: ["products"],
  queryFn: async (): Promise<Product[]> => {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) {
      const cached = readProductCache();
      if (cached) return cached;
      throw new Error(error.message);
    }
    const products = data.map(rowToProduct);
    writeProductCache(products);
    return products;
  },
  // Show cached products instantly, then refresh silently in the background.
  initialData: readProductCache,
  initialDataUpdatedAt: 0,
  staleTime: 60_000,
});

export type SiteContent = {
  banners: { title: string; body: string; button: string; link: string }[];
};

export const siteContentQuery = queryOptions({
  queryKey: ["site_content"],
  queryFn: async (): Promise<SiteContent> => {
    const { data } = await supabase.from("site_content").select("data").eq("id", "site").maybeSingle();
    const raw: unknown = data?.data;
    if (raw && typeof raw === "object" && "banners" in raw && Array.isArray(raw.banners)) {
      return { banners: raw.banners.filter(isBanner) };
    }
    return { banners: [] };
  },
  staleTime: 60_000,
});

function isBanner(b: unknown): b is SiteContent["banners"][number] {
  return !!b && typeof b === "object" && "title" in b && "body" in b;
}

function isCachedProduct(p: unknown): p is Product {
  return !!p && typeof p === "object" && "id" in p && typeof p.id === "string" && "name" in p && typeof p.name === "string";
}
