import { describe, expect, it } from "vitest";
import { heroProducts, heroSlides, money, productWhatsAppMessage, randomHeroProducts, stockLabel, type Product } from "@/lib/store";

const p = (id: string, extra: Partial<Product> = {}): Product => ({
  id, name: id, category: "Desks", price: 1000, images: ["/x.jpg"], image: "/x.jpg", stockQuantity: 10, description: "", featured: false, ...extra,
});

describe("store rules", () => {
  it("shows Call for Price when a product has no price", () => {
    expect(money(null)).toBe("Call for Price");
    expect(money(25000)).toBe("KES 25,000");
  });
  it("labels stock: 0 out, 1-5 only X left, above 5 in stock", () => {
    expect(stockLabel(0)).toBe("Out of Stock");
    expect(stockLabel(3)).toBe("Only 3 Left");
    expect(stockLabel(6)).toBe("In Stock");
  });
  it("selects ten random products with photos for the hero", () => {
    const many = Array.from({ length: 14 }, (_, i) => p(String(i + 1)));
    many.push(p("no-photo", { image: "" }));
    const selected = randomHeroProducts(many, () => 0.5);
    expect(selected).toHaveLength(10);
    expect(new Set(selected.map((x) => x.id)).size).toBe(10);
    expect(selected.every((x) => x.image)).toBe(true);
    expect(heroProducts(many)).toHaveLength(10);
  });
  it("places the logo first and after every four hero products", () => {
    const ten = Array.from({ length: 10 }, (_, i) => p(String(i + 1)));
    const slides = heroSlides(ten);
    expect(slides).toHaveLength(13);
    expect(slides.map((slide, index) => slide.kind === "logo" ? index : -1).filter((index) => index >= 0)).toEqual([0, 5, 10]);
    expect(slides.filter((slide) => slide.kind === "product")).toHaveLength(10);
  });
  it("WhatsApp order message ends with exactly one product link", () => {
    const msg = productWhatsAppMessage({ id: "abc", name: "Desk", price: 25000 });
    expect(msg.match(/https?:\/\//g)).toHaveLength(1);
    expect(msg.endsWith("*Link:* https://scottsfurniture.co.ke/product/abc")).toBe(true);
    expect(msg).toContain("*Price:* KSh 25,000");
  });
});
