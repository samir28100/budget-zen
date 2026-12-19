import { describe, expect, it } from "vitest";
import { generateWeek } from "@/lib/generator";
import { sampleMenus } from "@/lib/sample-menus";

describe("menus types indexés", () => {
  it("ont des adresses uniques", () => {
    const slugs = sampleMenus.map((m) => m.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each(sampleMenus.map((m) => [m.slug, m] as const))(
    "%s : titre et adresse suivent le budget",
    (_, m) => {
      expect(m.title).toContain(`${m.input.budget} €`);
      expect(m.slug.startsWith(`${m.input.budget}-euros-`)).toBe(true);
    },
  );

  it.each(sampleMenus.map((m) => [m.slug, m] as const))("%s tient dans son budget", (_, m) => {
    const r = generateWeek(m.input);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.total).toBeLessThanOrEqual(m.input.budget);
      // Le titre annonce le budget : le menu doit en être proche (pas 39 € pour « à 60 € »).
      expect(r.total).toBeGreaterThanOrEqual(m.input.budget * 0.9);
    }
  });
});
