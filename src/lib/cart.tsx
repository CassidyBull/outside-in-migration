import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { CartItem, Product } from "./store";

type CartCtx = {
  items: CartItem[];
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (p: Product) => void;
  change: (id: string, delta: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const value = useMemo<CartCtx>(
    () => ({
      items,
      open,
      setOpen,
      add: (p) => {
        setItems((prev) =>
          prev.some((i) => i.id === p.id)
            ? prev.map((i) => (i.id === p.id ? { ...i, quantity: i.quantity + 1 } : i))
            : [...prev, { ...p, quantity: 1 }],
        );
        setOpen(true);
      },
      change: (id, delta) =>
        setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i))),
      remove: (id) => setItems((prev) => prev.filter((i) => i.id !== id)),
      clear: () => setItems([]),
    }),
    [items, open],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart(): CartCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be inside CartProvider");
  return c;
}
