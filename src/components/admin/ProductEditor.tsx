import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { categories, imagePath, type Product } from "@/lib/store";

const SLOTS = ["Main", "Front", "Side Angle", "Detail", "In Room"];
const field = "w-full border border-sand-strong bg-white px-4 py-3 outline-hidden focus:border-bronze";

type Draft = { name: string; price: string; category: string; stock: string; featured: boolean; description: string };

export function ProductEditor({ product, onClose, onSaved }: { product: Product | null; onClose: () => void; onSaved: (msg: string) => void }) {
  const [draft, setDraft] = useState<Draft>({
    name: product?.name ?? "",
    price: product?.price === null || product === null ? "" : String(product.price),
    category: product?.category ?? "Desks",
    stock: String(product?.stockQuantity ?? 10),
    featured: product?.featured ?? false,
    description: product?.description ?? "",
  });
  const [images, setImages] = useState<string[]>(() => SLOTS.map((_, i) => product?.images[i] ?? ""));
  const [uploading, setUploading] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  const upload = async (index: number, file: File | undefined) => {
    if (!file) return;
    setUploading(index);
    const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `catalog/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("product-images").upload(path, file, { contentType: file.type });
    setUploading(null);
    if (error) {
      setToast(`Photo upload failed: ${error.message}`);
      return;
    }
    setImages((cur) => cur.map((img, i) => (i === index ? `/api/public/images/${path}` : img)));
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const price = draft.price.trim() === "" ? null : Number(draft.price);
    const stock = Number(draft.stock);
    if (price !== null && (!Number.isFinite(price) || price < 0)) return setToast("Price (KES) is invalid.");
    if (!Number.isInteger(stock) || stock < 0) return setToast("Stock Quantity is invalid.");
    setSaving(true);
    const row = {
      name: draft.name.trim(),
      price: price === null ? null : Math.round(price),
      category: draft.category,
      stock_quantity: stock,
      featured: draft.featured,
      description: draft.description.trim(),
      images: images.filter(Boolean).map(imagePath),
    };
    const { error } = product
      ? await supabase.from("products").update(row).eq("id", product.id)
      : await supabase.from("products").insert(row);
    setSaving(false);
    if (error) return setToast(error.message);
    onSaved("Saved - Now Live!");
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-espresso/60 p-4 sm:p-8">
      <form onSubmit={(e) => void save(e)} className="mx-auto max-w-3xl border border-sand bg-cream shadow-2xl">
        <div className="flex items-center justify-between border-b border-sand bg-white p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-bronze">Catalog editor</p>
            <h2 className="mt-2 font-display text-3xl">{product ? "Edit product" : "Add new product"}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close editor"><X /></button>
        </div>
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <label className="sm:col-span-2"><span className="mb-2 block text-xs font-bold uppercase tracking-wider">Product Name</span><input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={field} /></label>
          <label><span className="mb-2 block text-xs font-bold uppercase tracking-wider">Price (KES) — empty for Call for Price</span><input type="number" min="0" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} className={field} /></label>
          <label><span className="mb-2 block text-xs font-bold uppercase tracking-wider">Category</span><select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className={field}>{categories.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label><span className="mb-2 block text-xs font-bold uppercase tracking-wider">Stock Quantity</span><input type="number" min="0" step="1" value={draft.stock} onChange={(e) => setDraft({ ...draft, stock: e.target.value })} className={field} /></label>
          <label className="flex items-center gap-3 self-end border border-sand-strong bg-white px-4 py-3"><input type="checkbox" checked={draft.featured} onChange={(e) => setDraft({ ...draft, featured: e.target.checked })} className="h-4 w-4 accent-walnut" /><span className="text-xs font-bold uppercase tracking-wider">Feature on homepage</span></label>
          <label className="sm:col-span-2"><span className="mb-2 block text-xs font-bold uppercase tracking-wider">Description</span><textarea required rows={4} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className={`resize-none ${field}`} /></label>
          <div className="sm:col-span-2">
            <span className="mb-3 block text-xs font-bold uppercase tracking-wider">Product Photos</span>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {SLOTS.map((label, i) => (
                <div key={label} className="border border-sand-strong bg-white p-2">
                  <div className="mb-2 flex h-24 items-center justify-center overflow-hidden bg-sand/50">
                    {images[i] ? <img src={images[i]} alt={`${label} preview`} className="h-full w-full object-cover" /> : <span className="text-center text-xs text-clay">{uploading === i ? "Uploading..." : "No photo"}</span>}
                  </div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider">{label}</p>
                  <div className="flex gap-1">
                    <label className="flex-1 cursor-pointer border border-sand-strong px-2 py-1.5 text-center text-[10px] font-bold">{images[i] ? "Change" : "Upload"}<input type="file" accept="image/*" onChange={(e) => void upload(i, e.target.files?.[0])} className="hidden" /></label>
                    <button type="button" onClick={() => setImages((cur) => cur.map((img, j) => (j === i ? "" : img)))} className="border border-sand-strong px-2 py-1.5 text-[10px] font-bold">Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-sand bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-destructive">{toast}</p>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} disabled={saving} className="border border-sand-strong px-5 py-3 text-sm font-bold disabled:opacity-50">Cancel</button>
            <button disabled={saving || uploading !== null} className="bg-walnut px-6 py-3 text-sm font-bold text-white disabled:opacity-60">{saving ? "Saving..." : "Save Product"}</button>
          </div>
        </div>
      </form>
    </div>
  );
}
