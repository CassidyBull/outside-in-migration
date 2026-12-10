import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, Copy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/lib/cart";
import { ACCOUNT, cartTotal, money, orderWhatsAppMessage, PAYBILL, waLink } from "@/lib/store";
import { pageHead } from "@/lib/seo";

const checkoutHead = pageHead("Checkout | Scott Furniture", "Complete your furniture order with M-PESA and WhatsApp.", "/checkout");

export const Route = createFileRoute("/checkout")({
  head: () => ({ ...checkoutHead, meta: [...checkoutHead.meta, { name: "robots", content: "noindex" }] }),
  component: Checkout,
});

const input = "w-full border border-sand-strong bg-white px-4 py-3 outline-hidden focus:border-bronze";

function Checkout() {
  const { items, clear, setOpen } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", phone: "", location: "", reference: "" });
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const total = cartTotal(items);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!items.length) return;
    const wa = window.open("", "_blank");
    setSending(true);
    setError("");
    const { error: dbError } = await supabase.from("store_orders").insert({
      customer_name: form.name,
      phone: form.phone,
      location: form.location,
      items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity })),
      total,
      payment_reference: form.reference || null,
    });
    setSending(false);
    if (dbError) {
      console.error(dbError);
      setError("We couldn't save your order. Please try again or message us on WhatsApp.");
      wa?.close();
      return;
    }
    const url = waLink(orderWhatsAppMessage(form, items));
    if (wa) wa.location.href = url; else window.location.href = url;
    clear();
    void navigate({ to: "/" });
  };

  if (!items.length) {
    return (
      <main className="container-wide py-20 text-center">
        <h1 className="font-display text-3xl">Your bag is empty.</h1>
        <Link to="/shop" className="mt-6 inline-block bg-walnut px-6 py-3 text-sm font-bold text-white">Browse the collection</Link>
      </main>
    );
  }

  return (
    <main className="container-wide py-10">
      <button type="button" onClick={() => setOpen(true)} className="mb-8 flex items-center gap-2 text-sm font-semibold text-clay"><ChevronLeft size={17} /> Back to bag</button>
      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.25em] text-bronze">Almost there</p>
          <h1 className="mt-3 font-display text-4xl">Complete your order.</h1>
          <p className="mt-3 text-sm leading-7 text-clay">Tell us where to deliver in Nairobi or anywhere across Kenya.</p>
          <form onSubmit={(e) => void submit(e)} className="mt-8 space-y-4">
            <input required placeholder="Full name" aria-label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} />
            <input required type="tel" placeholder="Phone number" aria-label="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={input} />
            <input required placeholder="Delivery location" aria-label="Delivery location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={input} />
            <div className="border border-sand bg-white p-5">
              <div className="flex items-start justify-between gap-4">
                <div><b className="text-sm">Pay via M-PESA</b><p className="mt-2 text-sm leading-6 text-clay">Paybill <strong className="text-espresso">{PAYBILL}</strong><br />Account <strong className="text-espresso">{ACCOUNT}</strong></p></div>
                <button type="button" onClick={() => { void navigator.clipboard?.writeText(`Paybill ${PAYBILL}, Account ${ACCOUNT}`); setCopied(true); }} className="flex shrink-0 items-center gap-1 border border-sand-strong px-3 py-2 text-xs font-bold">{copied ? "Copied" : <><Copy size={13} /> Copy</>}</button>
              </div>
              <input placeholder="M-PESA transaction code (optional)" aria-label="M-PESA transaction code" value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} className={`mt-4 text-sm ${input}`} />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <button disabled={sending} className="w-full bg-walnut py-4 text-sm font-bold text-white disabled:opacity-60">{sending ? "Sending..." : "I have paid — send order"} <ArrowRight className="ml-2 inline" size={16} /></button>
          </form>
        </div>
        <aside className="h-fit border border-sand bg-white p-6">
          <h2 className="font-display text-2xl">Order summary</h2>
          {items.map((i) => <div key={i.id} className="mt-5 flex justify-between gap-4 text-sm"><span>{i.name} <span className="text-clay">× {i.quantity}</span></span><b className="shrink-0">{money((i.price ?? 0) * i.quantity)}</b></div>)}
          <div className="mt-6 flex justify-between border-t border-sand pt-5"><span>Total</span><b className="text-xl">{money(total)}</b></div>
        </aside>
      </div>
    </main>
  );
}
