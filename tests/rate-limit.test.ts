import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { isRateLimited } = await import("@/lib/rate-limit");

describe("isRateLimited", () => {
  it("bloque au-delà du maximum, puis libère après une heure", () => {
    const t = 1_000_000;
    expect(isRateLimited("k", 2, t)).toBe(false);
    expect(isRateLimited("k", 2, t + 1)).toBe(false);
    expect(isRateLimited("k", 2, t + 2)).toBe(true);
    expect(isRateLimited("k", 2, t + 60 * 60 * 1000 + 5)).toBe(false);
  });
});
