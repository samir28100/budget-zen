import { encodeInput, type GeneratorInput } from "@/lib/generator";

const none = { vegetarian: false, porkFree: false, lactoseFree: false };

/** Les 3 menus types de l'accueil. Graines fixes : le menu ne change pas d'un build à l'autre. */
export const sampleMenus: { title: string; description: string; input: GeneratorInput }[] = [
  {
    title: "Solo à 30 €",
    description: "1 adulte, midi et soir, recettes express.",
    input: {
      budget: 30,
      adults: 1,
      children: 0,
      meals: { lunch: true, dinner: true },
      constraints: none,
      mode: "express",
      seed: 101,
    },
  },
  {
    title: "En couple à 40 €",
    description: "2 adultes, midi et soir, batch cooking.",
    input: {
      budget: 40,
      adults: 2,
      children: 0,
      meals: { lunch: true, dinner: true },
      constraints: none,
      mode: "batch",
      seed: 202,
    },
  },
  {
    title: "En famille à 60 €",
    description: "2 adultes et 2 enfants, midi et soir, batch cooking.",
    input: {
      budget: 60,
      adults: 2,
      children: 2,
      meals: { lunch: true, dinner: true },
      constraints: none,
      mode: "batch",
      seed: 303,
    },
  },
];

export const sampleMenuCodes = sampleMenus.map((m) => encodeInput(m.input));
