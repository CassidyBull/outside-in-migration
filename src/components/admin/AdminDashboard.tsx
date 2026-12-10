import { useState } from "react";
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { LayoutGrid, PackageCheck, ShoppingBag } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { productsQuery, siteContentQuery, type SiteContent } from "@/lib/products";
import { ACCOUNT, money, PAYBILL, stockLabel, WHATSAPP_NUMBER, type Product } from "@/lib/store";
import { PhotoPlaceholder } from "@/components/store/brand";
import { stockTone } from "@/components/store/ProductCard";
import { ProductEditor } from "./ProductEditor";

function describeItems(items: unknown): string {
  if (!Array.isArray(items)) return "";
  return items
    .map((it: unknown) => {
      if (!it || typeof it !== "object") return "";
      const name = "name" in it && typeof it.name === "string" ? it.name : "Item";
      const qty = "quantity" in it && typeof it.quantity === "number" ? it.quantity : 1;
      return `${name} x${qty}`;
    })
    .join(", ");
}

type Tab = "products" | "orders" | "banners" | "settings";
const STATUSES = ["Pending", "Paid", "Delivered"];

export function AdminDashboard({ onSignOut }: { onSignOut: () => void }) {
  const qc = useQueryClient();
  const { data: products } = useSuspenseQuery(productsQuery);
  const [tab, setTab] = useState<Tab>("products");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<Product | null | undefined>(undefined);
  const orders = useQuery({
    queryKey: ["admin_orders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("store_orders").select("*").order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data;
    },
  });

  const refresh = () => qc.invalidateQueries({ queryKey: productsQuery.queryKey });
  const toggleStock = useMutation({
    mutationFn: async (p: Product) => {
      const { error } = await supabase.from("products").update({ stock_quantity: p.stockQuantity > 0 ? 0 : 10 }).eq("id", p.id);
      if (error) throw new Error(error.message);
      return p.name;
    },
    onSuccess: async (name) => { setMessage(`${name} updated.`); await refresh(); },
    onError: (e) => setMessage(e.message),
  });
  const remove = useMutation({
    mutationFn: async (p: Product) => {
      const { error } = await supabase.from("products").delete().eq("id", p.id);
      if (error) throw new Error(error.message);
      return p.name;
    },
    onSuccess: async (name) => { setMessage(`${name} deleted.`); await refresh(); },
    onError: (e) => setMessage(e.message),
  });
  const setStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("store_orders").update({ payment_status: status }).eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin_orders"] }),
    onError: (e) => setMessage(e.message),
  });

  const tabBtn = (t: Tab, label: string) => (
    <button type="button" onClick={() => setTab(t)} className={`whitespace-nowrap border-b-2 pb-4 ${tab === t ? "border-gold" : "border-transparent text-clay"}`}>{label}</button>
  );
  const ok = /updated\.$|deleted\.$|Live/.test(message);

  return (
    <main className="container-wide py-12">
      <div className="flex flex-col justify-between gap-5 border-b border-sand pb-7 sm:flex-row sm:items-end">
        <div><p className="text-xs font-bold uppercase tracking-[.25em] text-bronze">Private area</p><h1 className="mt-3 font-display text-4xl">Admin dashboard</h1></div>
        <div className="flex items-center gap-4">
          <button type="button" onClick={() => setEditing(null)} className="bg-walnut px-4 py-3 text-sm font-bold text-white">+ Add New Product</button>
          <button type="button" onClick={onSignOut} className="text-sm font-bold text-clay">Sign out</button>
        </div>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="bg-espresso p-6 text-white"><PackageCheck className="text-gold" /><p className="mt-7 text-sm text-latte">Catalog pieces</p><b className="font-display text-3xl">{products.length}</b></div>
        <div className="bg-white p-6"><ShoppingBag className="text-bronze" /><p className="mt-7 text-sm text-clay">Total orders</p><b className="font-display text-3xl">{orders.data?.length ?? "…"}</b></div>
        <div className="bg-white p-6"><LayoutGrid className="text-bronze" /><p className="mt-7 text-sm text-clay">In stock</p><b className="font-display text-3xl">{products.filter((p) => p.stockQuantity > 0).length}</b></div>
      </div>
      <div className="mt-12 flex gap-6 overflow-x-auto border-b border-sand text-sm font-bold">
        {tabBtn("products", "Products")}{tabBtn("orders", "Orders")}{tabBtn("banners", "Banners")}{tabBtn("settings", "Store settings")}
      </div>
      {message && <p className={`mt-5 text-sm ${ok ? "text-success" : "text-destructive"}`}>{message}</p>}

      {tab === "products" && (
        <div className="mt-6 overflow-x-auto bg-white">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="border-b border-sand text-xs uppercase tracking-wider text-clay"><tr><th className="p-4">Product</th><th className="p-4">Price</th><th className="p-4">Stock</th><th className="p-4">Action</th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-sand/60">
                  <td className="p-4"><div className="flex items-center gap-3">{p.image ? <img src={p.image} alt="" loading="lazy" className="h-11 w-11 shrink-0 object-cover" /> : <PhotoPlaceholder small />}<span className="font-semibold">{p.name}</span>{p.featured && <span className="bg-gold px-2 py-0.5 text-[10px] font-bold">FEATURED</span>}</div></td>
                  <td className="p-4">{money(p.price)}</td>
                  <td className={`p-4 ${stockTone(p.stockQuantity)}`}>{stockLabel(p.stockQuantity)} ({p.stockQuantity})</td>
                  <td className="p-4"><div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => toggleStock.mutate(p)} className="border border-sand-strong px-3 py-2 text-xs font-bold">Toggle stock</button>
                    <button type="button" onClick={() => setEditing(p)} className="border border-sand-strong px-3 py-2 text-xs font-bold">EDIT</button>
                    <button type="button" onClick={() => { if (window.confirm(`Are you sure you want to delete ${p.name}?`)) remove.mutate(p); }} className="border border-destructive/30 px-3 py-2 text-xs font-bold text-destructive">DELETE</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "orders" && (
        <div className="mt-6 overflow-x-auto bg-white">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-sand text-xs uppercase tracking-wider text-clay"><tr><th className="p-4">Customer</th><th className="p-4">Items</th><th className="p-4">Total</th><th className="p-4">M-PESA code</th><th className="p-4">Status</th></tr></thead>
            <tbody>
              {(orders.data ?? []).map((o) => (
                <tr key={o.id} className="border-b border-sand/60 align-top">
                  <td className="p-4"><b>{o.customer_name}</b><br /><span className="text-clay">{o.phone} · {o.location}</span><br /><span className="text-xs text-clay">{new Date(o.created_at).toLocaleString("en-KE")}</span></td>
                  <td className="p-4">{describeItems(o.items)}</td>
                  <td className="p-4">{money(o.total)}</td>
                  <td className="p-4">{o.payment_reference ?? "—"}</td>
                  <td className="p-4"><select aria-label="Order status" value={o.payment_status} onChange={(e) => setStatus.mutate({ id: o.id, status: e.target.value })} className="border border-sand-strong px-2 py-1">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.data?.length === 0 && <p className="p-10 text-center text-sm text-clay">Orders will appear here after customers check out.</p>}
          {orders.error && <p className="p-10 text-center text-sm text-destructive">Orders could not be loaded.</p>}
        </div>
      )}

      {tab === "banners" && <BannersEditor onMessage={setMessage} />}

      {tab === "settings" && (
        <div className="mt-6 max-w-2xl border border-sand bg-white p-6">
          <h2 className="font-display text-2xl">Business details</h2>
          <p className="mt-2 text-sm leading-6 text-clay">Customer-facing details are Paybill {PAYBILL}, Account {ACCOUNT} and WhatsApp +{WHATSAPP_NUMBER}. Ask for a change and they will be updated across the site.</p>
        </div>
      )}

      {editing !== undefined && (
        <ProductEditor product={editing} onClose={() => setEditing(undefined)} onSaved={(msg) => { setEditing(undefined); setMessage(msg); void refresh(); }} />
      )}
    </main>
  );
}

const LABELS = ["Office banner", "Home banner"];
const empty = { title: "", body: "", button: "", link: "" };

function BannersEditor({ onMessage }: { onMessage: (m: string) => void }) {
  const qc = useQueryClient();
  const { data } = useSuspenseQuery(siteContentQuery);
  const [slots, setSlots] = useState<SiteContent["banners"]>(() => LABELS.map((_, i) => data.banners[i] ?? empty));
  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("site_content").upsert({ id: "site", data: { banners: slots }, updated_at: new Date().toISOString() });
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => { onMessage("Saved - Live"); await qc.invalidateQueries({ queryKey: siteContentQuery.queryKey }); },
    onError: (e) => onMessage(e.message),
  });
  const set = (i: number, k: keyof (typeof slots)[number], v: string) => setSlots((cur) => cur.map((s, j) => (j === i ? { ...s, [k]: v } : s)));
  const input = "w-full border border-sand-strong px-3 py-2 text-sm outline-hidden";
  return (
    <div className="mt-6">
      <p className="mb-4 max-w-2xl text-sm leading-6 text-clay">These banners appear near the bottom of the homepage. Leave both empty to show the default text boxes.</p>
      <div className="grid gap-4 lg:grid-cols-2">
        {slots.map((s, i) => (
          <div key={LABELS[i]} className="space-y-2 border border-sand bg-white p-4">
            <b className="text-sm">{LABELS[i]}</b>
            <input placeholder="Title" aria-label={`${LABELS[i]} title`} value={s.title} onChange={(e) => set(i, "title", e.target.value)} className={input} />
            <textarea placeholder="Body text" rows={2} value={s.body} onChange={(e) => set(i, "body", e.target.value)} className={`resize-none ${input}`} />
            <input placeholder="Button text" value={s.button} onChange={(e) => set(i, "button", e.target.value)} className={input} />
            <input placeholder="Button link" value={s.link} onChange={(e) => set(i, "link", e.target.value)} className={input} />
          </div>
        ))}
      </div>
      <div className="mt-5 flex justify-end"><button type="button" onClick={() => save.mutate()} className="bg-walnut px-6 py-3 text-sm font-bold text-white">Save Banners</button></div>
    </div>
  );
}
