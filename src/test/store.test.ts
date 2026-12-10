import { describe, expect, it } from "vitest";
import { heroProducts, money, productWhatsAppMessage, stockLabel, type Product } from "@/lib/store";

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
  it("hero prefers featured products, else the latest five with photos", () => {
    const list = [p("a"), p("b", { featured: true }), p("c", { image: "" })];
    expect(heroProducts(list).map((x) => x.id)).toEqual(["b"]);
    const many = ["1", "2", "3", "4", "5", "6"].map((id) => p(id));
    expect(heroProducts(many).map((x) => x.id)).toEqual(["2", "3", "4", "5", "6"]);
  });
  it("WhatsApp order message ends with exactly one product link", () => {
    const msg = productWhatsAppMessage({ id: "abc", name: "Desk", price: 25000 });
    expect(msg.match(/https?:\/\//g)).toHaveLength(1);
    expect(msg.endsWith("*Link:* https://scottsfurniture.co.ke/product/abc")).toBe(true);
    expect(msg).toContain("*Price:* KSh 25,000");
  });
});
