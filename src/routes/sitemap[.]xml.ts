import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { SITE_URL } from "@/lib/store";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const pages = ["", "shop", "about", "contact", "help", "faq"];
        const urls = pages.map((p) => `  <url><loc>${SITE_URL}/${p}</loc><changefreq>weekly</changefreq></url>`);
        const url = process.env["SUPABASE_URL"];
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        if (url && key) {
          const client = createClient(url, key);
          const { data } = await client.from("products").select("id, created_at").order("created_at");
          for (const row of data ?? []) {
            urls.push(`  <url><loc>${SITE_URL}/product/${row.id}</loc><lastmod>${String(row.created_at).slice(0, 10)}</lastmod><changefreq>weekly</changefreq></url>`);
          }
        }
        return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`, {
          headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" },
        });
      },
    },
  },
});
