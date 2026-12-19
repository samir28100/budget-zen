import { describe, expect, it } from "vitest";
import { generateWeek, type GeneratorInput } from "@/lib/generator";
import { weekView } from "@/lib/generator/week-extras";
import { packsToBuy, shareLinks, shoppingListText } from "@/lib/generator/shopping-text";

const input: GeneratorInput = {
  budget: 40,
  adults: 2,
  children: 0,
  meals: { lunch: true, dinner: true },
  constraints: { vegetarian: false, porkFree: false, lactoseFree: false },
  mode: "batch",
  seed: 1234,
};

describe("packsToBuy", () => {
  it("dit les paquets comme en magasin", () => {
    expect(packsToBuy(1, "paquet de 500 g")).toBe("1 paquet de 500 g");
    expect(packsToBuy(2, "sachet de 1 kg")).toBe("2 sachets de 1 kg");
    expect(packsToBuy(3, "boîte de 400 g (250 g égouttés)")).toBe(
      "3 boîtes de 400 g (250 g égouttés)",
    );
    expect(packsToBuy(1, "1 pièce (environ 1 kg)")).toBe("1 pièce (environ 1 kg)");
    expect(packsToBuy(2, "1 pièce (environ 1 kg)")).toBe("2 pièces (environ 1 kg)");
    expect(packsToBuy(2, "1 kg")).toBe("2 × 1 kg");
    expect(packsToBuy(2, "lot de 6")).toBe("2 lots de 6");
  });
});

describe("shoppingListText", () => {
  const r = generateWeek(input);
  if (!r.ok) throw new Error("semaine attendue");
  const url = "https://www.tenirlemois.fr/menu/abc";

  it("range par rayon, avec le total et le lien du menu", () => {
    const view = weekView(r, {});
    const text = shoppingListText(view, url);
    const lines = text.split("\n");
    expect(lines[0]).toBe("🛒 Mes courses de la semaine — Tenir le mois");
    for (const g of view.shoppingList) expect(lines).toContain(g.label.toLocaleUpperCase("fr-FR"));
    expect(lines.at(-1)).toBe(`Menu complet : ${url}`);
    expect(lines.at(-2)).toMatch(/^Total estimé : \d+,\d\d\u00a0€$/);
  });

  it("laisse de côté ce que j'ai déjà", () => {
    const first = r.shoppingList[0].lines[0];
    const text = shoppingListText(weekView(r, { owned: [first.ingredientId] }), url);
    expect(text).not.toContain(`- ${first.name} :`);
  });

  it("prépare les liens WhatsApp, SMS et e-mail", () => {
    const links = shareLinks("a b\nc");
    expect(links.whatsapp).toBe("https://wa.me/?text=a%20b%0Ac");
    expect(links.sms).toBe("sms:?&body=a%20b%0Ac");
    expect(links.email).toMatch(/^mailto:\?subject=.+&body=a%20b%0Ac$/);
  });
});
