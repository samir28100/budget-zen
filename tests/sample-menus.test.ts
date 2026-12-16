import { describe, expect, it } from "vitest";
import { generateWeek } from "@/lib/generator";
import { sampleMenus } from "@/lib/sample-menus";

describe("menus types indexés", () => {
  it("ont des adresses uniques", () => {
    const slugs = sampleMenus.map((m) => m.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each(sampleMenus.map((m) => [m.slug, m] as const))("%s tient dans son budget", (_, m) => {
    const r = generateWeek(m.input);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.total).toBeLessThanOrEqual(m.input.budget);
    }
  });
});
