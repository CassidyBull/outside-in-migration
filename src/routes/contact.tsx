import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle } from "lucide-react";
import { pageHead } from "@/lib/seo";
import { DIRECTOR_EMAIL, HELP_EMAIL, WHATSAPP_NUMBER, waLink } from "@/lib/store";
import { SocialLinks } from "@/components/store/brand";
import { InfoPage, STORE_INTRO } from "@/components/store/InfoPage";

export const Route = createFileRoute("/contact")({
  head: () => pageHead("Contact | Scott Furniture Enterprises Nairobi", "Visit our showroom at KenAfric Business Park, Ruaraka, or reach us on WhatsApp and email.", "/contact"),
  component: Contact,
});

function Contact() {
  return (
    <InfoPage eyebrow="Get in touch" title="Let’s talk about your space." intro={STORE_INTRO}>
      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        <a href={`mailto:${HELP_EMAIL}`} className="border border-sand bg-white p-7 hover:border-bronze"><Mail className="text-bronze" /><h3 className="mt-5 font-display text-2xl">Help Centre</h3><p className="mt-2 text-sm text-clay">{HELP_EMAIL}</p></a>
        <a href={`mailto:${DIRECTOR_EMAIL}`} className="border border-sand bg-white p-7 hover:border-bronze"><Mail className="text-bronze" /><h3 className="mt-5 font-display text-2xl">Director</h3><p className="mt-2 text-sm text-clay">{DIRECTOR_EMAIL}</p></a>
        <div className="border border-sand bg-white p-7"><MapPin className="text-bronze" /><h3 className="mt-5 font-display text-2xl">Showroom</h3><p className="mt-2 text-sm leading-6 text-clay">KenAfric Business Park<br />Ruaraka, Nairobi, Kenya</p></div>
        <a href={waLink("Hello Scott Furniture Enterprises.")} target="_blank" rel="noreferrer" className="border border-sand bg-white p-7 hover:border-bronze"><MessageCircle className="text-bronze" /><h3 className="mt-5 font-display text-2xl">WhatsApp</h3><p className="mt-2 text-sm text-clay">+{WHATSAPP_NUMBER}</p></a>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <span className="mr-1 text-xs font-bold uppercase tracking-[.25em] text-bronze">Follow us</span>
        <SocialLinks linkClassName="rounded-full border border-sand-strong p-2.5 text-espresso transition hover:border-bronze" />
      </div>
    </InfoPage>
  );
}
