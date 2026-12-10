import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, ShieldCheck, Truck } from "lucide-react";
import { HELP_EMAIL, heroProducts, heroSlides, money, randomHeroProducts, type Product } from "@/lib/store";
import { FlipLogo } from "./brand";
import { Button } from "@/components/ui/button";

function LogoSlide() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-5 bg-white text-center">
      <FlipLogo className="h-28 w-28 rounded-full border-2 border-gold" />
      <p className="font-display text-3xl text-espresso">SCOTT ENTERPRISES</p>
      <Link to="/shop" className="inline-flex items-center gap-2 bg-gold px-6 py-3 text-sm font-bold text-espresso transition hover:bg-gold-hover">Shop Now <ArrowRight size={15} /></Link>
    </div>
  );
}

function ProductSlide({ p, first }: { p: Product; first: boolean }) {
  return (
    <>
      <Link to="/product/$id" params={{ id: p.id }} className="block h-full w-full" aria-label={`View ${p.name}`}>
        <img src={p.image} alt={`${p.name} Nairobi - Scott Furniture`} loading={first ? "eager" : "lazy"} className="h-full w-full object-cover" />
      </Link>
      <span className="absolute left-4 top-4 bg-gold px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-espresso">Featured</span>
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-espresso/95 via-espresso/60 to-transparent px-4 pb-20 pt-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-gold">{p.category}</p>
            <h3 className="mt-1 break-words font-display text-xl sm:text-2xl">{p.name}</h3>
            <p className="mt-1 text-sm font-bold text-white">{money(p.price)}</p>
          </div>
          <Link to="/product/$id" params={{ id: p.id }} className="inline-flex shrink-0 items-center gap-2 bg-gold px-4 py-3 text-xs font-bold text-espresso transition hover:bg-gold-hover">Shop Now <ArrowRight size={14} /></Link>
        </div>
      </div>
    </>
  );
}

export function Hero({ products }: { products: Product[] }) {
  const [slideProducts, setSlideProducts] = useState(() => heroProducts(products));
  const slides = useMemo(() => heroSlides(slideProducts), [slideProducts]);
  const total = slides.length;
  const [slide, setSlide] = useState(0);
  const [hover, setHover] = useState(false);
  const [stopped, setStopped] = useState(false);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setStopped(true);
  }, []);
  useEffect(() => {
    setSlideProducts(randomHeroProducts(products));
  }, [products]);
  useEffect(() => {
    if (hover || stopped || total <= 1) return;
    const t = setInterval(() => setSlide((s) => (s + 1) % total), 900);
    return () => clearInterval(t);
  }, [hover, stopped, total]);

  const go = (d: number) => setSlide((s) => (s + d + total) % total);
  const current = slide % total;

  return (
    <section className="relative overflow-hidden bg-espresso text-white">
      <div className="absolute -right-28 -top-28 h-96 w-96 rounded-full border border-gold/20" />
      <div className="container-wide relative grid min-h-[590px] items-center gap-12 py-20 lg:grid-cols-[1.05fr_.95fr]">
        <div className="fade-up">
          <p className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[.3em] text-gold"><span className="h-px w-8 bg-gold" />Furniture with intent</p>
          <h1 className="font-display text-5xl leading-[1.07] sm:text-6xl lg:text-[72px]">Office Furniture in Nairobi<br /><i className="font-normal text-latte">that means business.</i></h1>
          <p className="mt-7 max-w-xl text-base leading-8 text-latte">Executive desks, ergonomic chairs, workstations, boardroom tables, recliners and dining sets — thoughtfully selected at KenAfric Business Park, Ruaraka, Nairobi. Delivered across Nairobi & Kenya.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/shop" className="inline-flex items-center gap-2 bg-walnut px-6 py-3.5 text-sm font-bold text-white transition hover:bg-walnut-hover">Shop now <ArrowRight size={16} /></Link>
            <a href={`mailto:${HELP_EMAIL}?subject=Bulk%20Furniture%20Quote`} className="inline-flex items-center gap-2 border border-white/40 px-6 py-3.5 text-sm font-bold transition hover:bg-white hover:text-espresso">Request bulk quote</a>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-5 text-sm text-latte">
            <span className="flex items-center gap-2"><ShieldCheck size={17} className="text-gold" />Reliable quality</span>
            <span className="flex items-center gap-2"><Truck size={17} className="text-gold" />Kenya-wide delivery</span>
          </div>
        </div>
        <div
          className="relative h-[360px] w-full touch-pan-y shadow-2xl sm:h-[470px]"
          role="region"
          aria-label="Featured furniture slideshow"
          aria-roledescription="carousel"
          onPointerEnter={(e) => { if (e.pointerType === "mouse") setHover(true); }}
          onPointerLeave={(e) => { if (e.pointerType === "mouse") setHover(false); }}
          onTouchStart={(e) => { touchStart.current = e.changedTouches[0]?.clientX ?? null; }}
          onTouchEnd={(e) => {
            const end = e.changedTouches[0]?.clientX;
            const start = touchStart.current;
            touchStart.current = null;
            if (start === null || end === undefined || Math.abs(end - start) < 40) return;
            go(end < start ? 1 : -1);
          }}
          onTouchCancel={() => { touchStart.current = null; }}
        >
          {slides.map((item, i) => (
            <div
              key={item.key}
              aria-hidden={i !== current}
              inert={i !== current}
              className={`absolute inset-0 transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${i === current ? "scale-100 opacity-100" : "pointer-events-none scale-105 opacity-0"}`}
            >
              {item.kind === "product" ? <ProductSlide p={item.product} first={i === 1} /> : <LogoSlide />}
            </div>
          ))}
          {total > 1 && (
            <>
              <Button type="button" variant="ghost" size="icon" aria-label="Previous slide" title="Previous slide" onClick={() => go(-1)} className="absolute left-3 top-1/3 size-11 -translate-y-1/2 rounded-full bg-espresso/70 text-primary-foreground hover:bg-espresso hover:text-primary-foreground sm:top-1/2"><ChevronLeft size={18} /></Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Next slide" title="Next slide" onClick={() => go(1)} className="absolute right-3 top-1/3 size-11 -translate-y-1/2 rounded-full bg-espresso/70 text-primary-foreground hover:bg-espresso hover:text-primary-foreground sm:top-1/2"><ChevronRight size={18} /></Button>
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1">
                {Array.from({ length: total }, (_, i) => (
                  <Button key={i} type="button" variant="ghost" size="icon" aria-label={`Go to slide ${i + 1}`} aria-current={i === current ? "true" : undefined} title={`Go to slide ${i + 1}`} onClick={() => setSlide(i)} className="size-7 rounded-full p-0 hover:bg-espresso/20">
                    <span className={`h-2 rounded-full transition-all motion-reduce:transition-none ${i === current ? "w-6 bg-gold" : "w-2 bg-clay/70"}`} />
                  </Button>
                ))}
                <Button type="button" variant="ghost" size="icon" onClick={() => setStopped(!stopped)} aria-label={stopped ? "Play slideshow" : "Pause slideshow"} title={stopped ? "Play slideshow" : "Pause slideshow"} className="ml-1 size-11 rounded-full bg-espresso/70 text-primary-foreground hover:bg-espresso hover:text-primary-foreground">
                  {stopped ? <Play size={12} /> : <Pause size={12} />}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
