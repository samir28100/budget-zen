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
