import { Link } from "@tanstack/react-router";
import { money, stockLabel, type Product } from "@/lib/store";
import { useCart } from "@/lib/cart";
import { PhotoPlaceholder } from "./brand";
import { ProductPhotoFlip } from "./ProductPhotoFlip";

export function stockTone(q: number) {
  return q === 0 ? "text-destructive" : q <= 5 ? "text-bronze" : "text-clay";
}

export function ProductCard({ product, flipPhotos = false }: { product: Product; flipPhotos?: boolean }) {
  const { add } = useCart();
  return (
    <article className="group overflow-hidden border border-sand bg-white">
      <Link to="/product/$id" params={{ id: product.id }} className="block">
        <div className="relative h-56 overflow-hidden bg-sand/50">
          {product.image ? (
            flipPhotos ? <ProductPhotoFlip product={product} /> : <img src={product.image} alt={`${product.name} Nairobi - Scott Furniture`} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <PhotoPlaceholder />
          )}
        </div>
        <div className="p-5">
          <h3 className="font-display text-lg font-semibold">{product.name}</h3>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="font-bold text-espresso">{money(product.price)}</span>
            <span className={`text-xs ${stockTone(product.stockQuantity)}`}>{stockLabel(product.stockQuantity)}</span>
          </div>
        </div>
      </Link>
      <div className="px-5 pb-5">
        <button
          type="button"
          disabled={product.stockQuantity === 0}
          onClick={() => add(product)}
          className="w-full bg-walnut py-3 text-sm font-bold text-white transition hover:bg-walnut-hover disabled:cursor-not-allowed disabled:bg-latte"
        >
          Add to cart
        </button>
      </div>
    </article>
  );
}
