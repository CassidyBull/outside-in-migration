import type { ReactNode } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Hero } from "@/components/store/Hero";
import type { Product } from "@/lib/store";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>,
}));

const products: Product[] = [{
  id: "desk", name: "Desk", category: "Desks", price: null,
  images: ["/logo.png"], image: "/logo.png", stockQuantity: 1,
  description: "", featured: true,
}];

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("homepage slideshow", () => {
  it("advances every 0.5 seconds and loops back to the logo", () => {
    vi.useFakeTimers();
    render(<Hero products={products} />);
    const first = screen.getByRole("button", { name: "Go to slide 1" });
    const second = screen.getByRole("button", { name: "Go to slide 2" });
    act(() => { vi.advanceTimersByTime(499); });
    expect(first).toHaveAttribute("aria-current", "true");
    act(() => { vi.advanceTimersByTime(1); });
    expect(second).toHaveAttribute("aria-current", "true");
    act(() => { vi.advanceTimersByTime(500); });
    expect(first).toHaveAttribute("aria-current", "true");
  });

  it("allows phone swipes without stopping autoplay", () => {
    vi.useFakeTimers();
    render(<Hero products={products} />);
    const region = screen.getByRole("region", { name: "Featured furniture slideshow" });
    fireEvent.pointerEnter(region, { pointerType: "touch" });
    fireEvent.touchStart(region, { changedTouches: [{ clientX: 250 }] });
    fireEvent.touchEnd(region, { changedTouches: [{ clientX: 100 }] });
    expect(screen.getByRole("button", { name: "Go to slide 2" })).toHaveAttribute("aria-current", "true");
    act(() => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole("button", { name: "Go to slide 1" })).toHaveAttribute("aria-current", "true");
  });

  it("keeps a slide still when paused and resumes at 0.5 seconds", () => {
    vi.useFakeTimers();
    render(<Hero products={products} />);
    fireEvent.click(screen.getByRole("button", { name: "Pause slideshow" }));
    act(() => { vi.advanceTimersByTime(1500); });
    expect(screen.getByRole("button", { name: "Go to slide 1" })).toHaveAttribute("aria-current", "true");
    fireEvent.click(screen.getByRole("button", { name: "Play slideshow" }));
    act(() => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole("button", { name: "Go to slide 2" })).toHaveAttribute("aria-current", "true");
  });
});