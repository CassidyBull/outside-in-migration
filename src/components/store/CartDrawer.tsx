import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { cartTotal, money } from "@/lib/store";
import { PhotoPlaceholder } from "./brand";

export function CartDrawer() {
  const { items, open, setOpen, change, remove } = useCart();
  const navigate = useNavigate();
  if (!open) return null;
  const total = cartTotal(items);
  return (
    <div className="fixed inset-0 z-50">
      <button type="button" aria-label="Close cart overlay" className="absolute inset-0 bg-espresso/50" onClick={() => setOpen(false)} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream shadow-2xl" aria-label="Shopping bag">
        <div className="flex items-center justify-between border-b border-sand p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-bronze">Your selection</p>
            <h2 className="mt-1 font-display text-2xl">Shopping bag</h2>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close cart"><X /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          {items.length ? items.map((i) => (
            <div key={i.id} className="mb-5 flex gap-4 border-b border-sand pb-5">
              {i.image ? <img src={i.image} alt={i.name} className="h-20 w-20 shrink-0 object-cover" /> : <div className="h-20 w-20 shrink-0"><PhotoPlaceholder small /></div>}
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-3">
                  <b className="font-display text-lg">{i.name}</b>
                  <button type="button" onClick={() => remove(i.id)} aria-label={`Remove ${i.name}`}><Trash2 size={15} className="text-clay" /></button>
                </div>
                <p className="mt-1 text-sm font-bold">{money(i.price)}</p>
                <div className="mt-3 flex w-fit items-center border border-sand-strong bg-white">
                  <button type="button" onClick={() => change(i.id, -1)} className="p-1.5" aria-label="Decrease quantity"><Minus size={14} /></button>
                  <span className="px-2 text-sm">{i.quantity}</span>
                  <button type="button" onClick={() => change(i.id, 1)} className="p-1.5" aria-label="Increase quantity"><Plus size={14} /></button>
                </div>
              </div>
            </div>
          )) : (
            <div className="py-20 text-center">
              <ShoppingBag className="mx-auto text-sand-strong" size={44} />
              <p className="mt-4 font-display text-2xl">Your bag is quiet</p>
              <p className="mt-2 text-sm text-clay">Add a piece you love to get started.</p>
            </div>
          )}
        </div>
        {items.length > 0 && (
          <div className="border-t border-sand bg-white p-6">
            <div className="mb-5 flex justify-between"><span className="text-sm text-clay">Estimated total</span><b className="text-xl">{money(total)}</b></div>
            <button type="button" onClick={() => { setOpen(false); void navigate({ to: "/checkout" }); }} className="w-full bg-walnut py-4 text-sm font-bold text-white">
              Continue to checkout <ArrowRight className="ml-2 inline" size={16} />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
