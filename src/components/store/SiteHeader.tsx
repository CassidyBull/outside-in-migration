import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { Logo, SocialLinks } from "./brand";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop Furniture" },
  { to: "/faq", label: "FAQ" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { items, setOpen: openCart } = useCart();
  const count = items.reduce((s, i) => s + i.quantity, 0);
  return (
    <header className="sticky top-0 z-40 border-b border-sand bg-cream/95 backdrop-blur">
      <div className="container-wide flex h-[76px] items-center justify-between gap-3">
        <Link to="/" aria-label="Home" className="min-w-0"><Logo /></Link>
        <nav className="hidden items-center gap-8 text-sm font-semibold md:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: true }} activeProps={{ className: "text-bronze" }}>{n.label}</Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-3">
          <SocialLinks className="hidden sm:flex" linkClassName="text-espresso" />
          <button type="button" onClick={() => openCart(true)} className="relative rounded-full border border-sand-strong p-2.5" aria-label="Open cart">
            <ShoppingBag size={18} />
            {count > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold">{count}</span>}
          </button>
          <button type="button" className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-sand bg-cream px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4 text-sm font-semibold">
            {NAV.map((n) => <Link key={n.to} to={n.to} onClick={() => setOpen(false)}>{n.label}</Link>)}
            <SocialLinks linkClassName="text-espresso" />
          </div>
        </nav>
      )}
    </header>
  );
}
