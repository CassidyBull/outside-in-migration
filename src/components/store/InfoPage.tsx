import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight } from "lucide-react";

export function InfoPage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: string; children?: ReactNode }) {
  return (
    <main className="container-wide py-16">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[.25em] text-bronze">{eyebrow}</p>
        <h1 className="mt-4 font-display text-5xl leading-tight">{title}</h1>
        <p className="mt-6 text-base leading-8 text-clay">{intro}</p>
      </div>
      {children}
      <Link to="/shop" className="mt-12 inline-block bg-walnut px-6 py-4 text-sm font-bold text-white">Browse the collection <ArrowRight className="ml-2 inline" size={16} /></Link>
    </main>
  );
}

export function QA({ items }: { items: [string, string][] }) {
  return (
    <div className="mt-12 max-w-3xl space-y-3">
      {items.map(([q, a]) => (
        <details key={q} className="group border border-sand bg-white p-5">
          <summary className="flex cursor-pointer list-none justify-between gap-3 font-semibold">{q}<ChevronRight className="shrink-0 transition group-open:rotate-90" size={18} /></summary>
          <p className="mt-4 text-sm leading-7 text-clay">{a}</p>
        </details>
      ))}
    </div>
  );
}

export const STORE_INTRO = "Scott Furniture Enterprises brings considered office, home and executive furniture to Nairobi and beyond. Visit us at KenAfric Business Park, Ruaraka, Nairobi, Kenya — or speak to our team about delivery, custom needs and bulk orders.";
