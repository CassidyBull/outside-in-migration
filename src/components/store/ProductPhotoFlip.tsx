import { useEffect, useState } from "react";
import type { Product } from "@/lib/store";

export function ProductPhotoFlip({ product }: { product: Pick<Product, "name" | "image" | "images"> }) {
  const photos = [...new Set(product.images.length ? product.images : [product.image])];
  const [current, setCurrent] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (hovered || reducedMotion || photos.length < 2) return;
    const timer = setInterval(() => setCurrent((index) => (index + 1) % photos.length), 1500);
    return () => clearInterval(timer);
  }, [hovered, photos.length, reducedMotion]);

  const active = photos.length ? current % photos.length : 0;
  return (
    <div
      role="group"
      aria-label={`${product.name} photos`}
      className="relative h-full w-full overflow-hidden [perspective:1000px]"
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={(event) => { if (event.pointerType === "mouse") setHovered(false); }}
    >
      <div className={`h-full w-full transition-transform duration-500 motion-reduce:transition-none [transform-style:preserve-3d] ${hovered ? "scale-105" : "scale-100"}`}>
        {photos.map((photo, index) => (
          <img
            key={`${photo}-${index}`}
            src={photo}
            alt={index === active ? `${product.name} Nairobi - Scott Furniture` : ""}
            aria-hidden={index !== active}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover transition-[transform,opacity] duration-700 ease-in-out motion-reduce:transition-none [backface-visibility:hidden] ${index === active ? "[transform:rotateY(0deg)] opacity-100" : "[transform:rotateY(180deg)] opacity-0"}`}
          />
        ))}
      </div>
    </div>
  );
}
