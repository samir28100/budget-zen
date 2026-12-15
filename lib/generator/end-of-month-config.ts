/** Réglages du mode « Fin de mois », sans dépendance lourde : importables côté client. */

export const EOM_DAYS_MAX = 31;
export const EOM_MONEY_MAX = 2000;

/** Ce qu'on propose de cocher : les produits qu'on a souvent chez soi. */
export const HOME_ITEMS: { label: string; ids: string[] }[] = [
  {
    label: "Féculents",
    ids: ["pates", "spaghetti", "riz", "semoule", "nouilles", "flocons-avoine", "pommes-de-terre"],
  },
  {
    label: "Légumineuses et conserves",
    ids: [
      "lentilles-vertes",
      "lentilles-corail",
      "pois-chiches",
      "haricots-rouges",
      "tomates-concassees",
      "coulis-tomate",
      "thon",
      "sardines",
      "mais",
    ],
  },
  {
    label: "Frigo",
    ids: ["oeufs", "lait", "beurre", "emmental", "creme", "yaourt", "jambon", "lardons"],
  },
  { label: "Légumes", ids: ["oignons", "carottes", "ail", "courgettes", "tomates", "poireaux"] },
  {
    label: "Congélateur",
    ids: ["epinards", "petits-pois", "haricots-verts", "poelee-legumes", "colin"],
  },
];
