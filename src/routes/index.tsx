import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, BadgeCheck, ClipboardList, Truck } from "lucide-react";
import { productsQuery, siteContentQuery } from "@/lib/products";
import { categories, DIRECTOR_EMAIL, HELP_EMAIL, WHATSAPP_NUMBER } from "@/lib/store";
import { pageHead } from "@/lib/seo";
import { CatalogLoader } from "@/components/store/brand";
import { Hero } from "@/components/store/Hero";
import { ProductCard } from "@/components/store/ProductCard";

export const Route = createFileRoute("/")({
  loader: ({ context }) =>
    Promise.all([context.queryClient.ensureQueryData(productsQuery), context.queryClient.ensureQueryData(siteContentQuery)]),
  head: () =>
    pageHead(
      "Office Furniture Nairobi | Executive Desks, Chairs, Sofas - Scott Furniture Enterprises Ruaraka",
      `Buy Office Furniture in Nairobi at Scott Furniture Enterprises, KenAfric Business Park, Ruaraka. Executive Desks from KES 25,000, Ergonomic Chairs, Workstations, Boardroom Tables, Recliners. Delivery in Nairobi. WhatsApp +${WHATSAPP_NUMBER}`,
      "/",
    ),
  pendingComponent: CatalogLoader,
  component: Index,
});

const TRUST = [
  { Icon: BadgeCheck, t: "Quality you can see", d: "Made for daily life" },
  { Icon: Truck, t: "Delivery across Kenya", d: "From our Nairobi showroom" },
  { Icon: ClipboardList, t: "Built for your brief", d: "Bulk orders welcome" },
];

function Index() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: content } = useSuspenseQuery(siteContentQuery);
  const banners = content.banners.filter((b) => b.title || b.body).slice(0, 2);
  return (
    <main>
      <Hero products={products} />
      <section className="border-b border-sand bg-white">
        <div className="container-wide grid gap-6 py-7 sm:grid-cols-3">
          {TRUST.map(({ Icon, t, d }) => (
            <div key={t} className="flex items-center gap-4">
              <Icon className="shrink-0 text-bronze" size={26} />
              <div><b className="text-sm">{t}</b><p className="mt-1 text-xs text-clay">{d}</p></div>
            </div>
          ))}
        </div>
      </section>
      <section className="container-wide py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.25em] text-bronze">Curated for you</p>
            <h2 className="mt-3 font-display text-4xl">Executive Desks in Nairobi.</h2>
          </div>
          <Link to="/shop" className="hidden items-center gap-2 text-sm font-bold text-walnut sm:flex">View all furniture <ArrowRight size={16} /></Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
        <Link to="/shop" className="mt-6 flex items-center gap-2 text-sm font-bold text-walnut sm:hidden">View all furniture <ArrowRight size={16} /></Link>
      </section>
      <section className="container-wide pb-4">
        <h2 className="font-display text-3xl">Office Chairs, Workstations & Boardroom Tables in Kenya</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-clay">Shop ergonomic office chairs, 2-way and 4-way workstations, boardroom tables, recliner sofas, dining sets, beds, wardrobes and file cabinets — all available for delivery in Nairobi and countrywide.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {categories.map((c) => <Link key={c} to="/shop" search={{ category: c }} className="border border-sand-strong bg-white px-4 py-2 text-xs font-bold hover:border-walnut">{c}</Link>)}
        </div>
      </section>
      <section className="container-wide py-10">
        <h2 className="font-display text-3xl">About Scott Furniture Enterprises</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-clay">Scott Furniture Enterprises is a premium office, home and executive furniture store at KenAfric Business Park, Ruaraka, Nairobi, Kenya. We stock executive desks from KES 25,000, ergonomic office chairs, workstations, boardroom tables, recliner sofas, dining sets, beds and wardrobes — with delivery in Nairobi within 1-3 days and across Kenya in 2-7 days. Pay with M-PESA Paybill 247247, Account 560559, or order instantly on WhatsApp +{WHATSAPP_NUMBER}. Bulk buyers — offices, schools, hospitals and churches — can request tailored quotes by emailing {HELP_EMAIL} or {DIRECTOR_EMAIL}.</p>
      </section>
      <section className="container-wide pb-16">
        <div className="grid gap-5 md:grid-cols-2">
          {banners.length ? banners.map((b) => (
            <div key={b.title + b.body} className="min-h-[280px] bg-walnut p-8 text-white">
              <p className="text-xs font-bold uppercase tracking-widest text-gold">{b.title}</p>
              <h3 className="mt-4 font-display text-3xl">{b.body}</h3>
              {b.button && <a href={b.link || "/shop"} className="mt-6 inline-block border border-white/50 px-5 py-3 text-sm font-bold">{b.button}</a>}
            </div>
          )) : (
            <>
              <div className="min-h-[200px] border border-sand-strong bg-white p-8">
                <h3 className="font-display text-2xl">For growing teams</h3>
                <p className="mt-3 text-sm leading-6 text-clay">Office desks, workstations and seating designed to move your business forward.</p>
                <Link to="/shop" className="mt-6 inline-block bg-walnut px-5 py-3 text-sm font-bold text-white">Shop office furniture</Link>
              </div>
              <div className="min-h-[200px] border border-sand-strong bg-white p-8">
                <h3 className="font-display text-2xl">For your home</h3>
                <p className="mt-3 text-sm leading-6 text-clay">Pieces with warmth and presence for the rooms you return to.</p>
                <Link to="/shop" className="mt-6 inline-block bg-walnut px-5 py-3 text-sm font-bold text-white">Explore home furniture</Link>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
