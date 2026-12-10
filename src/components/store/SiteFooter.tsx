import { Link } from "@tanstack/react-router";
import { Mail, MapPin } from "lucide-react";
import { ACCOUNT, DIRECTOR_EMAIL, HELP_EMAIL, PAYBILL, WHATSAPP_NUMBER, waLink } from "@/lib/store";
import { Logo, SocialLinks } from "./brand";

export function SiteFooter() {
  return (
    <footer className="bg-espresso text-white">
      <div className="container-wide grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-5 max-w-xs text-sm leading-7 text-latte">Premium office, home and executive furniture for spaces that mean business.</p>
          <SocialLinks size={16} className="mt-5" linkClassName="rounded-full border border-white/20 p-2 hover:border-gold" />
        </div>
        <div>
          <h3 className="font-display text-lg">Explore</h3>
          <div className="mt-5 flex flex-col gap-3 text-sm text-latte">
            <Link to="/shop" className="hover:text-white">Shop Furniture</Link>
            <Link to="/faq" className="hover:text-white">FAQ</Link>
            <Link to="/help" className="hover:text-white">Help Centre</Link>
            <Link to="/about" className="hover:text-white">About Us</Link>
            <Link to="/admin" className="hover:text-white">Admin Login</Link>
            <a href="/llms.txt" target="_blank" rel="noreferrer" className="hover:text-white">For AI</a>
          </div>
        </div>
        <div>
          <h3 className="font-display text-lg">Visit our showroom</h3>
          <p className="mt-5 flex gap-2 text-sm leading-7 text-latte"><MapPin className="mt-1 shrink-0 text-gold" size={16} />KenAfric Business Park,<br />Ruaraka, Nairobi, Kenya</p>
          <p className="mt-3 text-sm text-latte">WhatsApp <a className="hover:text-white" href={waLink("Hello Scott Furniture Enterprises.")} target="_blank" rel="noreferrer">+{WHATSAPP_NUMBER}</a></p>
          <p className="mt-3 text-sm text-latte">Mon - Sat: 8am - 6pm</p>
        </div>
        <div>
          <h3 className="font-display text-lg">Need help?</h3>
          <div className="mt-5 space-y-3 text-sm text-latte">
            <p className="flex gap-2"><Mail size={16} className="shrink-0 text-gold" />{HELP_EMAIL}</p>
            <p className="flex gap-2"><Mail size={16} className="shrink-0 text-gold" />{DIRECTOR_EMAIL}</p>
            <p className="mt-5 border-t border-white/10 pt-4">M-PESA Paybill <b className="text-white">{PAYBILL}</b><br />Account <b className="text-white">{ACCOUNT}</b></p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-latte/80">
        Scott Furniture Enterprises — KenAfric Business Park, Ruaraka, Nairobi, Kenya — +{WHATSAPP_NUMBER} — {HELP_EMAIL}
        <br />© 2026 Scott Furniture Enterprises. Crafted for better spaces in Kenya.
      </div>
    </footer>
  );
}
