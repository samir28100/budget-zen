import { describe, expect, it } from "vitest";
import { feteOn, shortDate, upcomingWeek, weekRange } from "@/lib/fetes";

describe("semaine et jours de fête", () => {
  it("prépare la semaine qui commence lundi prochain", () => {
    const days = upcomingWeek(new Date(2026, 11, 19)); // samedi 19 décembre 2026
    expect(days[0].getDate()).toBe(21);
    expect(days[0].getDay()).toBe(1);
    expect(days[6].getDate()).toBe(27);
  });

  it("garde la semaine en cours le lundi", () => {
    expect(upcomingWeek(new Date(2026, 11, 21))[0].getDate()).toBe(21);
  });

  it("repère Noël et le jour de l'an", () => {
    expect(feteOn(new Date(2026, 11, 25))).toContain("Noël");
    expect(feteOn(new Date(2027, 0, 1))).toContain("année");
    expect(feteOn(new Date(2026, 11, 22))).toBeNull();
  });

  it("écrit les dates en français", () => {
    const days = upcomingWeek(new Date(2026, 11, 19));
    expect(shortDate(days[0])).toBe("21 déc.");
    expect(weekRange(days)).toBe("du 21 au 27 décembre");
    expect(weekRange(upcomingWeek(new Date(2026, 11, 26)))).toBe("du 28 décembre au 3 janvier");
  });
});
