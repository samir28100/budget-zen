import { encodeInput, type GeneratorInput } from "@/lib/generator";

const none = { vegetarian: false, porkFree: false, lactoseFree: false };

/**
 * Menus types indexés par Google, chacun avec une adresse lisible (/menu-semaine/<slug>) qui
 * reprend la requête visée (« menu semaine 30 euros 1 personne »…). Les 3 premiers sont aussi
 * affichés sur l'accueil. Graines fixes : le menu ne change pas d'un build à l'autre.
 */
export interface SampleMenu {
  slug: string;
  /** Titre court (cartes de l'accueil). */
  title: string;
  description: string;
  /** Pour qui, en toutes lettres (titre de page). */
  who: string;
  /** Paragraphe d'introduction propre à la page. */
  intro: string;
  input: GeneratorInput;
}

const both = { lunch: true, dinner: true };

export const sampleMenus: SampleMenu[] = [
  {
    slug: "30-euros-1-personne",
    title: "Solo à 30 €",
    description: "1 adulte, midi et soir, recettes express.",
    who: "1 personne",
    intro:
      "Quatorze repas, midi et soir, pour une personne seule avec un budget de 30 €. Les recettes sont rapides et les restes du soir font le déjeuner du lendemain.",
    input: {
      budget: 30,
      adults: 1,
      children: 0,
      meals: both,
      constraints: none,
      mode: "express",
      seed: 101,
    },
  },
  {
    slug: "40-euros-2-personnes",
    title: "En couple à 40 €",
    description: "2 adultes, midi et soir, batch cooking.",
    who: "2 personnes",
    intro:
      "Une semaine complète pour deux avec un budget de 40 €. On cuisine en grosses quantités deux fois dans la semaine, et on n'achète que des paquets qui servent plusieurs fois.",
    input: {
      budget: 40,
      adults: 2,
      children: 0,
      meals: both,
      constraints: none,
      mode: "batch",
      seed: 202,
    },
  },
  {
    slug: "60-euros-famille-4-personnes",
    title: "En famille à 60 €",
    description: "2 adultes et 2 enfants, midi et soir, batch cooking.",
    who: "une famille de 4",
    intro:
      "Deux adultes, deux enfants, midi et soir pendant 7 jours, avec un budget de 60 €. Des plats simples, cuisinés en avance.",
    input: {
      budget: 60,
      adults: 2,
      children: 2,
      meals: both,
      constraints: none,
      mode: "batch",
      seed: 59531,
    },
  },
  {
    slug: "20-euros-etudiant",
    title: "Étudiant à 20 €",
    description: "1 personne, le soir seulement, recettes express.",
    who: "un étudiant",
    intro:
      "Sept dîners pour un budget de 20 €, pensés pour une petite cuisine et peu de temps. Le midi, on compte sur le restaurant universitaire ou les restes.",
    input: {
      budget: 20,
      adults: 1,
      children: 0,
      meals: { lunch: false, dinner: true },
      constraints: none,
      mode: "express",
      seed: 404,
    },
  },
  {
    slug: "35-euros-1-personne-vegetarien",
    title: "Végétarien solo à 35 €",
    description: "1 adulte, midi et soir, sans viande ni poisson.",
    who: "1 personne, végétarien",
    intro:
      "Une semaine sans viande ni poisson pour un budget de 35 € : lentilles, pois chiches, œufs et légumes font le gros du travail, et coûtent peu.",
    input: {
      budget: 35,
      adults: 1,
      children: 0,
      meals: both,
      constraints: { ...none, vegetarian: true },
      mode: "express",
      seed: 505,
    },
  },
  {
    slug: "40-euros-2-personnes-vegetarien",
    title: "Végétarien en couple à 40 €",
    description: "2 adultes, midi et soir, sans viande ni poisson.",
    who: "2 personnes, végétarien",
    intro:
      "Quatorze repas végétariens pour deux avec un budget de 40 €. Les légumineuses remplacent la viande et le budget respire.",
    input: {
      budget: 40,
      adults: 2,
      children: 0,
      meals: both,
      constraints: { ...none, vegetarian: true },
      mode: "batch",
      seed: 28252,
    },
  },
  {
    slug: "30-euros-famille-4-personnes",
    title: "Famille serrée à 30 €",
    description: "2 adultes et 2 enfants, le soir seulement.",
    who: "une famille de 4, le soir",
    intro:
      "Les dîners de toute une famille pendant 7 jours avec un budget de 30 €. Les midis se passent à la cantine ou au travail, le soir tout le monde mange la même chose.",
    input: {
      budget: 30,
      adults: 2,
      children: 2,
      meals: { lunch: false, dinner: true },
      constraints: none,
      mode: "batch",
      seed: 63567,
    },
  },
  {
    slug: "45-euros-2-personnes-sans-four",
    title: "Sans four à 45 €",
    description: "2 adultes, midi et soir, tout à la poêle ou à la casserole.",
    who: "2 personnes, sans four",
    intro:
      "Pas de four, pas de problème : quatorze repas pour deux avec un budget de 45 €, tous faits à la poêle ou à la casserole. Idéal en studio ou en résidence.",
    input: {
      budget: 45,
      adults: 2,
      children: 0,
      meals: both,
      constraints: { ...none, noOven: true },
      mode: "express",
      seed: 909,
    },
  },
];

/** Les menus affichés sur l'accueil. */
export const featuredMenus = sampleMenus.slice(0, 3);

export const sampleMenuCodes = sampleMenus.map((m) => encodeInput(m.input));

export function getSampleMenu(slug: string) {
  return sampleMenus.find((m) => m.slug === slug);
}

/** Le menu type qui correspond à un code de menu, s'il y en a un. */
export function sampleMenuForCode(code: string) {
  return sampleMenus.find((m) => encodeInput(m.input) === code);
}
