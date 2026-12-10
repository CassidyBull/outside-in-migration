import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal } from "lucide-react";
import { z } from "zod";
import { productsQuery } from "@/lib/products";
import { categories, filterProducts, type SortKey } from "@/lib/store";
import { pageHead } from "@/lib/seo";
import { CatalogLoader } from "@/components/store/brand";
import { ProductCard } from "@/components/store/ProductCard";

const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  sort: z.string().optional(),
});

export const Route = createFileRoute("/shop")({
  validateSearch: searchSchema,
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  head: () => pageHead("Shop Office & Home Furniture in Nairobi | Scott Furniture", "Browse desks, chairs, workstations, cabinets, sofas and dining sets with KES prices and delivery across Kenya.", "/shop"),
  pendingComponent: CatalogLoader,
  component: Shop,
});

function toSort(v: string | undefined): SortKey {
  return v === "low" || v === "high" ? v : "featured";
}

function Shop() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const q = search.q ?? "";
  const category = search.category ?? "All";
  const sort = toSort(search.sort);
  const filtered = filterProducts(products, q, category, sort);
  const set = (patch: { q?: string; category?: string; sort?: string }) =>
    navigate({ to: ".", search: (prev) => {
      const next = { ...prev, ...patch };
      if (!next.q) delete next.q;
      if (!next.category || next.category === "All") delete next.category;
      if (!next.sort || next.sort === "featured") delete next.sort;
      return next;
    }, replace: true });

  return (
    <main className="container-wide py-14">
      <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.25em] text-bronze">The collection</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">Furniture for good work.</h1>
          <p className="mt-3 max-w-lg text-sm leading-7 text-clay">From first desk to the boardroom, make every room feel considered.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-clay"><SlidersHorizontal size={16} />{filtered.length} pieces</div>
      </div>
      <div className="mb-8 grid gap-3 md:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search className="absolute left-4 top-3.5 text-clay" size={17} />
          <input value={q} onChange={(e) => void set({ q: e.target.value })} placeholder="Search furniture" aria-label="Search furniture" className="h-11 w-full border border-sand-strong bg-white pl-11 pr-4 text-sm outline-hidden focus:border-bronze" />
        </div>
        <select value={category} onChange={(e) => void set({ category: e.target.value })} className="h-11 border border-sand-strong bg-white px-4 text-sm" aria-label="Category">
          <option>All</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={sort} onChange={(e) => void set({ sort: e.target.value })} className="h-11 border border-sand-strong bg-white px-4 text-sm" aria-label="Sort">
          <option value="featured">Sort: Featured</option>
          <option value="low">Price: Low to high</option>
          <option value="high">Price: High to low</option>
        </select>
      </div>
      <div className="mb-10 flex gap-2 overflow-x-auto pb-2">
        {["All", ...categories].map((c) => (
          <button type="button" key={c} onClick={() => void set({ category: c })} className={`whitespace-nowrap border px-4 py-2 text-xs font-bold transition ${category === c ? "border-espresso bg-espresso text-white" : "border-sand-strong bg-white hover:border-walnut"}`}>{c}</button>
        ))}
      </div>
      {filtered.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => <ProductCard key={p.id} product={p} flipPhotos />)}
        </div>
      ) : (
        <div className="border border-dashed border-sand-strong py-20 text-center">
          <p className="font-display text-2xl">{products.length ? "No pieces found" : "No products yet"}</p>
          <p className="mt-2 text-sm text-clay">{products.length ? "Try a different search or category." : "Check back soon — our collection is being updated."}</p>
        </div>
      )}
    </main>
  );
}
