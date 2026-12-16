import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/actions/count-visit", () => ({ countVisit: vi.fn() }));
const { isArrival } = await import("@/components/layout/visit-beacon");

describe("isArrival", () => {
  it("compte une arrivée directe ou depuis un autre site", () => {
    expect(isArrival("", "www.tenirlemois.fr")).toBe(true);
    expect(isArrival("https://www.google.com/", "www.tenirlemois.fr")).toBe(true);
    expect(isArrival("pas une url", "www.tenirlemois.fr")).toBe(true);
  });

  it("ne recompte pas une page ouverte depuis le site lui-même", () => {
    expect(isArrival("https://www.tenirlemois.fr/recettes", "www.tenirlemois.fr")).toBe(false);
  });
});
