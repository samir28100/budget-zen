/**
 * Portions de référence d'un repas principal d'adulte, et d'où elles viennent.
 *
 * Sources :
 * - PNNS, mangerbouger.fr (Santé publique France), pages « Les recommandations sur
 *   l'alimentation » : viande, poisson, œufs, fruits et légumes, légumes secs, féculents.
 * - Avis et rapport de l'Anses sur l'actualisation des repères du PNNS (2016-2017), repris
 *   par ces pages (fréquences, limites de viande et de charcuterie).
 * - Les pages PNNS ne donnent pas de poids pour les féculents ni pour les légumes secs :
 *   on prend alors les grammages adultes du GEM-RCN (Recommandation Nutrition, v2.0, juillet
 *   2015, annexe 2.2), le référentiel officiel des portions en restauration collective.
 * Le détail et les liens sont dans docs/portions.md et sur la page /portions.
 */

/** Viande, volaille, poisson : « environ 100 g […], c'est-à-dire la portion d'un adulte » (PNNS). */
export const MEAT_FISH_PORTION_G = 100;

/** « … (ou 2 œufs), c'est-à-dire la portion d'un adulte » (PNNS). */
export const EGGS_PER_PORTION = 2;

/** Cuisse de volaille avec os : 140 à 180 g (GEM-RCN, annexe 2.2) ; on prend le milieu. */
export const BONE_IN_POULTRY_PORTION_G = 160;

/** Féculents cuits (riz, pâtes, pommes de terre) : 200 à 250 g (GEM-RCN, annexe 2.2). */
export const STARCH_COOKED_PORTION_G = 200;

/** Légumes secs cuits : 200 à 250 g (GEM-RCN, annexe 2.2). */
export const LEGUMES_COOKED_PORTION_G = 200;

/**
 * Légumes : une portion PNNS fait 80 à 100 g, et il en faut au moins 3 par jour. Nos menus
 * n'ont pas d'entrée (« si vous n'avez pas fait d'entrée, ajoutez plus de légumes », PNNS) :
 * on retient donc 150 g, la portion de légumes cuits du GEM-RCN (annexe 2.2).
 */
export const VEGETABLES_PORTION_G = 150;

/** Le GEM-RCN admet ±10 % autour des grammages : en dessous de 90 %, la portion est trop légère. */
export const TOLERANCE = 0.9;

/**
 * « Gros appétit » : féculents et légumes secs passent du bas (200 g) au haut (250 g) de la
 * fourchette du GEM-RCN, soit ×1,25.
 */
export const BIG_APPETITE_FACTOR = 250 / 200;

/**
 * Profil « Sportif » : protéines renforcées à chaque repas.
 *
 * - Anses (2007, rappelé sur anses.fr, « Protéines : rôle, sources et apports recommandés ») :
 *   « la référence nutritionnelle en protéines des adultes en bonne santé est de 0,83 g/kg/j ».
 * - Afssa, rapport « Apport en protéines : consommation, qualité, besoins et recommandations »
 *   (2007), chapitre sur les sportifs, tel que résumé par le Pr X. Bigard (Cerin, « Besoins
 *   protéiques du sportif de loisir et de compétition », 2011) : pour un sportif d'endurance
 *   entraîné (4 à 5 séances par semaine d'au moins une heure), le besoin augmente de 20 à 25 %,
 *   « soit 1,1 g/kg/j » ; pour un sportif de force qui entretient sa masse musculaire, l'apport
 *   minimal est de 1,1 à 1,2 g/kg/j. Pour le sportif de loisir, le besoin « ne diffère pas » de
 *   celui de la population générale.
 * On retient le bas de ces valeurs (1,1 g/kg/j), rapporté à la référence de 0,83 g/kg/j : les
 * sources de protéines de chaque repas sont multipliées par 1,1 / 0,83 ≈ 1,33. Pas de
 * complément : la même source précise qu'au moins deux tiers des protéines doivent venir de
 * l'alimentation, et l'Anses ne recommande pas les compléments protéinés.
 */
export const PROTEIN_REFERENCE_G_PER_KG = 0.83;
export const PROTEIN_ACTIVE_G_PER_KG = 1.1;
export const SPORT_PROTEIN_FACTOR = PROTEIN_ACTIVE_G_PER_KG / PROTEIN_REFERENCE_G_PER_KG;

/**
 * Sources de protéines les moins chères du catalogue, par portion PNNS : c'est elles que le
 * profil « Sportif » augmente. Quand une recette n'en contient pas assez (bœuf, colin,
 * saucisses…), le complément est un fromage blanc nature (ou des œufs, sans lactose).
 */
export const CHEAP_PROTEIN_IDS = [
  "lentilles-vertes",
  "lentilles-corail",
  "pois-casses",
  "pois-chiches",
  "haricots-rouges",
  "haricots-blancs",
  "oeufs",
  "poulet-filet",
  "poulet-cuisses",
  "thon",
  "fromage-blanc",
];

/**
 * Restes de plats faits maison : « Conservez au réfrigérateur et consommez le plus rapidement
 * possible (dans les 3 jours) les restes des repas faits maison » (Santé publique France,
 * Manger Bouger, « Petit guide de la conservation des aliments et règles d'hygiène », sur
 * sante.fr). L'Anses dit de même pour les aliments sensibles entamés (« dans les 3 jours »).
 * Un plat cuisiné le jour J est donc mangé au plus tard le jour J + 2.
 */
export const LEFTOVER_MAX_DAYS = 3;
