import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { rowToProduct, type Product } from "./store";

export const productsQuery = queryOptions({
  queryKey: ["products"],
  queryFn: async (): Promise<Product[]> => {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return data.map(rowToProduct);
  },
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
