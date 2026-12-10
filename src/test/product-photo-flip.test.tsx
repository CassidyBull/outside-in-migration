import type { ReactNode } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProductPhotoFlip } from "@/components/store/ProductPhotoFlip";
import { ProductCard } from "@/components/store/ProductCard";
import type { Product } from "@/lib/store";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/product/desk">{children}</a>,
}));

vi.mock("@/lib/cart", () => ({
  useCart: () => ({ add: vi.fn() }),
}));

const product = {
  name: "Desk",
  image: "/desk-one.jpg",
  images: ["/desk-one.jpg", "/desk-two.jpg", "/desk-three.jpg"],
};

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("product photo flipping", () => {
  it("flips to the next photo every 1.5 seconds", () => {
    vi.useFakeTimers();
    render(<ProductPhotoFlip product={product} />);
    expect(screen.getByRole("img")).toHaveAttribute("src", "/desk-one.jpg");
    act(() => { vi.advanceTimersByTime(1499); });
    expect(screen.getByRole("img")).toHaveAttribute("src", "/desk-one.jpg");
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.getByRole("img")).toHaveAttribute("src", "/desk-two.jpg");
    act(() => { vi.advanceTimersByTime(1500); });
    expect(screen.getByRole("img")).toHaveAttribute("src", "/desk-three.jpg");
  });

  it("pauses while the pointer is over the product and resumes afterward", () => {
    vi.useFakeTimers();
    render(<ProductPhotoFlip product={product} />);
    const photos = screen.getByRole("group", { name: "Desk photos" });
    fireEvent.pointerEnter(photos, { pointerType: "mouse" });
    act(() => { vi.advanceTimersByTime(4500); });
    expect(screen.getByRole("img")).toHaveAttribute("src", "/desk-one.jpg");
    fireEvent.pointerLeave(photos, { pointerType: "mouse" });
    act(() => { vi.advanceTimersByTime(1500); });
    expect(screen.getByRole("img")).toHaveAttribute("src", "/desk-two.jpg");
  });

  it("skips duplicate photos and does not flip a single unique photo", () => {
    vi.useFakeTimers();
    render(<ProductPhotoFlip product={{ ...product, images: ["/desk-one.jpg", "/desk-one.jpg"] }} />);
    act(() => { vi.advanceTimersByTime(5000); });
    expect(screen.getByRole("img")).toHaveAttribute("src", "/desk-one.jpg");
  });

  it("keeps product cards static unless catalogue photo flipping is enabled", () => {
    const fullProduct: Product = {
      ...product,
      id: "desk",
      category: "Desks",
      price: 1000,
      stockQuantity: 5,
      description: "",
      featured: false,
    };
    const { rerender } = render(<ProductCard product={fullProduct} />);
    expect(screen.queryByRole("group", { name: "Desk photos" })).not.toBeInTheDocument();
    rerender(<ProductCard product={fullProduct} flipPhotos />);
    expect(screen.getByRole("group", { name: "Desk photos" })).toBeInTheDocument();
  });
});
