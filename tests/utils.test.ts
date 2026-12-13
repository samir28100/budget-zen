import { describe, expect, it } from "vitest";
import { formatEuros } from "@/lib/utils";

describe("formatEuros", () => {
  it("formate à la française", () => {
    expect(formatEuros(12.5).replace(/\s/g, " ")).toBe("12,50 €");
  });
});
