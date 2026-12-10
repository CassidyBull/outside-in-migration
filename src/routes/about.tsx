import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, Sparkles, Truck } from "lucide-react";
import { pageHead } from "@/lib/seo";
import { InfoPage, STORE_INTRO } from "@/components/store/InfoPage";

export const Route = createFileRoute("/about")({
  head: () => pageHead("About Us | Scott Furniture Enterprises Ruaraka", "Premium office, home and executive furniture from KenAfric Business Park, Ruaraka, Nairobi.", "/about"),
  component: () => (
    <InfoPage eyebrow="Our story" title="Furniture with a point of view." intro={STORE_INTRO}>
      <div className="mt-14 grid gap-5 sm:grid-cols-3">
        <div className="bg-espresso p-7 text-white"><Sparkles className="text-gold" /><h3 className="mt-10 font-display text-2xl">Considered</h3><p className="mt-3 text-sm leading-6 text-latte">Pieces chosen for a balance of utility and quiet confidence.</p></div>
        <div className="bg-walnut p-7 text-white"><Truck className="text-gold" /><h3 className="mt-10 font-display text-2xl">Delivered</h3><p className="mt-3 text-sm leading-6 text-latte">Reliable delivery from Ruaraka to homes and businesses across Kenya.</p></div>
        <div className="border border-sand bg-white p-7"><ShieldCheck className="text-bronze" /><h3 className="mt-10 font-display text-2xl">Dependable</h3><p className="mt-3 text-sm leading-6 text-clay">Support before, during and after you find the right piece.</p></div>
      </div>
    </InfoPage>
  ),
});
