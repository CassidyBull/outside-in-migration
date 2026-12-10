import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronLeft, MessageCircle, ShieldCheck, Truck, X } from "lucide-react";
import { productsQuery } from "@/lib/products";
import { ACCOUNT, money, PAYBILL, productWhatsAppMessage, SITE_URL, stockLabel, waLink } from "@/lib/store";
import { useCart } from "@/lib/cart";
import { PhotoPlaceholder } from "@/components/store/brand";

export const Route = createFileRoute("/product/$id")({
  loader: async ({ context, params }) => {
    const products = await context.queryClient.ensureQueryData(productsQuery);
    const product = products.find((p) => p.id === params.id);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.product;
    if (!p) return { meta: [{ title: "Product not found | Scott Furniture" }, { name: "robots", content: "noindex" }] };
    const title = `${p.name} in Nairobi - ${money(p.price)} | Scott Furniture`;
    const desc = `${p.name}, ${money(p.price)}, Nairobi, Ruaraka. Delivery in Nairobi & across Kenya. Scott Furniture Enterprises, KenAfric Business Park.`;
    const url = `${SITE_URL}/product/${p.id}`;
    const image = p.image ? `${SITE_URL}${p.image}` : `${SITE_URL}/logo.png`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "product" },
        { property: "og:url", content: url },
        { property: "og:image", content: image },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: image },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.name,
          description: p.description,
          category: p.category,
          image: [image],
          brand: { "@type": "Brand", name: "Scott Furniture Enterprises" },
          ...(p.price !== null ? { offers: { "@type": "Offer", price: p.price, priceCurrency: "KES", availability: p.stockQuantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", url } } : {}),
        }),
      }],
    };
  },
  errorComponent: () => <main className="container-wide py-20 text-center">This product didn't load. <Link to="/shop" className="font-bold underline">Back to the shop</Link></main>,
  notFoundComponent: () => (
    <main className="container-wide py-20 text-center">
      <h1 className="font-display text-3xl">We couldn't find that piece.</h1>
      <Link to="/shop" className="mt-6 inline-block bg-walnut px-6 py-3 text-sm font-bold text-white">Browse the collection</Link>
    </main>
  ),
  component: ProductPage,
});

const labels = ["Front", "Side Angle", "Detail", "Full View", "In Room"];

function ProductPage() {
  const { id } = Route.useParams();
  const { data: products } = useSuspenseQuery(productsQuery);
  const product = products.find((p) => p.id === id);
  const { add } = useCart();
  const [view, setView] = useState(0);
  const [zoom, setZoom] = useState(false);
  const touchStart = useRef<number | null>(null);
  useEffect(() => setView(0), [id]);
  if (!product) return null;
  const gallery = product.images;
  const tone = product.stockQuantity === 0 ? "destructive" : product.stockQuantity <= 5 ? "gold" : "success";
  const shown = gallery[view] ?? gallery[0];

  return (
    <main className="container-wide py-10">
      <Link to="/shop" className="mb-8 flex items-center gap-2 text-sm font-semibold text-clay"><ChevronLeft size={17} /> Back to collection</Link>
      <div className="grid gap-12 lg:grid-cols-2">
        <div>
          <button
            type="button"
            className="relative block h-[430px] w-full overflow-hidden bg-white sm:h-[540px]"
            onClick={() => shown && setZoom(true)}
            onTouchStart={(e) => { touchStart.current = e.changedTouches[0]?.clientX ?? null; }}
            onTouchEnd={(e) => {
              const end = e.changedTouches[0]?.clientX;
              const start = touchStart.current;
              if (start === null || end === undefined || Math.abs(end - start) < 40) return;
              setView((c) => (end < start ? Math.min(c + 1, gallery.length - 1) : Math.max(c - 1, 0)));
            }}
          >
            {shown ? <img src={shown} alt={`${product.name} Nairobi - Scott Furniture`} className="h-full w-full object-contain" /> : <PhotoPlaceholder />}
            {shown && <span className="absolute bottom-4 right-4 bg-espresso/80 px-3 py-2 text-xs font-bold text-white">Click to enlarge</span>}
          </button>
          {gallery.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-3">
              {gallery.map((src, i) => (
                <button type="button" key={`${i}-${src}`} onClick={() => setView(i)} className={`overflow-hidden border-2 ${view === i ? "border-gold" : "border-transparent"}`}>
                  <div className="h-20 overflow-hidden bg-white"><img src={src} alt={`${labels[i] ?? "View"} view of ${product.name}`} loading="lazy" className="h-full w-full object-cover" /></div>
                  <span className="block bg-white py-2 text-[10px] font-bold uppercase tracking-wider">{labels[i] ?? `View ${i + 1}`}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col justify-center">
          <p className="text-xs font-bold uppercase tracking-[.25em] text-bronze">{product.category}</p>
          <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">{product.name}</h1>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <span className="bg-gold px-3 py-1 text-2xl font-bold text-espresso">{money(product.price)}</span>
            <span className={`flex items-center gap-1 text-sm text-${tone === "gold" ? "bronze" : tone}`}><span className={`h-2 w-2 rounded-full bg-${tone}`} />{stockLabel(product.stockQuantity)}</span>
          </div>
          <p className="mt-7 max-w-lg whitespace-pre-line text-base leading-8 text-clay">{product.description || "Every piece is selected to bring lasting comfort, character and functionality to your space."}</p>
          <dl className="mt-6 max-w-lg space-y-1 text-sm text-clay">
            <div className="flex gap-2"><dt className="font-bold text-espresso">Price:</dt><dd>{money(product.price)}</dd></div>
            <div className="flex gap-2"><dt className="font-bold text-espresso">Type:</dt><dd>{product.category}</dd></div>
            <div className="flex gap-2"><dt className="font-bold text-espresso">Delivery time:</dt><dd>1-3 days within Nairobi · 2-7 days across Kenya</dd></div>
            <div className="flex gap-2"><dt className="font-bold text-espresso">Payment:</dt><dd>M-PESA Paybill {PAYBILL}, Account {ACCOUNT}</dd></div>
          </dl>
          <div className="mt-9 flex flex-wrap gap-3">
            <button type="button" disabled={product.stockQuantity === 0} onClick={() => add(product)} className="bg-walnut px-7 py-4 text-sm font-bold text-white hover:bg-walnut-hover disabled:bg-latte">Add to cart</button>
            <a href={waLink(productWhatsAppMessage(product))} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-walnut px-6 py-4 text-sm font-bold text-walnut"><MessageCircle size={17} /> Order on WhatsApp</a>
          </div>
          <div className="mt-10 grid gap-4 border-t border-sand pt-7 text-sm text-clay sm:grid-cols-2">
            <div className="flex gap-3"><Truck className="shrink-0 text-bronze" size={19} /><span><b className="text-espresso">Delivery</b><br />Nairobi & across Kenya</span></div>
            <div className="flex gap-3"><ShieldCheck className="shrink-0 text-bronze" size={19} /><span><b className="text-espresso">Confidence</b><br />Quality checked before dispatch</span></div>
          </div>
        </div>
      </div>
      {zoom && shown && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-espresso/95 p-5">
          <button type="button" className="absolute inset-0" onClick={() => setZoom(false)} aria-label="Close enlarged photo" />
          <button type="button" className="absolute right-5 top-5 z-10 text-white" onClick={() => setZoom(false)} aria-label="Close"><X size={28} /></button>
          <img src={shown} alt={product.name} className="relative max-h-[90vh] max-w-[92vw] object-contain" />
        </div>
      )}
    </main>
  );
}
