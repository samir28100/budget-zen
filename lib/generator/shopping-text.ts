import type { ShoppingGroup, ShoppingLine } from "./types";
import { formatQuantity } from "@/lib/format";
import { formatEuros } from "@/lib/utils";

/** Ce qu'il faut de la semaine pour écrire la liste à partager ou à imprimer. */
export interface ShareableList {
  shoppingList: ShoppingGroup[];
  pantry: ShoppingLine[];
  total: number;
}

const TITLE = "🛒 Mes courses de la semaine — Tenir le mois";

/** Pluriel du premier mot d'un format de paquet (« sachet » → « sachets », « lot » → « lots »). */
function plural(word: string) {
  if (/[sx]$/.test(word)) return word;
  if (word.endsWith("al")) return `${word.slice(0, -2)}aux`;
  return `${word}s`;
}

/**
 * Ce qu'il faut acheter, comme on le dit en magasin : « 1 paquet de 500 g »,
 * « 2 sachets de 1 kg », « 3 pièces (environ 1 kg) », « 2 × 1 kg ».
 */
export function packsToBuy(packs: number, packLabel: string): string {
  const label = packLabel.trim();
  const unitary = label.match(/^1 (\p{L}+)(.*)$/u);
  if (unitary && !/^(k?g|[cm]?l|L)$/.test(unitary[1]))
    return packs === 1 ? label : `${packs} ${plural(unitary[1])}${unitary[2]}`;
  if (/^\d/.test(label)) return packs === 1 ? label : `${packs} × ${label}`;
  const [first, ...rest] = label.split(" ");
  const word = packs === 1 ? first : plural(first);
  return [String(packs), word, ...rest].join(" ");
}

/** Les espaces fines de l'affichage des prix passent mal dans certains SMS : espace insécable. */
function euros(value: number) {
  return formatEuros(value).replace(/\u202f/g, "\u00a0");
}

function groupLines(groups: ShoppingGroup[]) {
  return groups.flatMap((g) => [
    "",
    g.label.toLocaleUpperCase("fr-FR"),
    ...g.lines.map((l) => `- ${l.name} : ${packsToBuy(l.packs, l.packLabel)}`),
  ]);
}

/** Petit frigo : les rayons de chaque passage en magasin. */
export function tripsOf(groups: ShoppingGroup[]) {
  const twoTrips = groups.some((g) => g.lines.some((l) => l.trip === 1));
  if (!twoTrips) return [{ title: null, groups }];
  return ([0, 1] as const).map((trip) => ({
    title: trip === 0 ? "Courses 1 · lundi" : "Courses 2 · jeudi",
    groups: groups
      .map((g) => ({ ...g, lines: g.lines.filter((l) => (l.trip ?? 0) === trip) }))
      .filter((g) => g.lines.length > 0),
  }));
}

/**
 * La liste en texte simple, rangée par rayon, à envoyer par WhatsApp, SMS ou e-mail.
 * Ce que la personne a coché « J'ai déjà » n'y est plus (déjà sorti de la semaine).
 */
export function shoppingListText(list: ShareableList, menuUrl: string): string {
  const lines: string[] = [TITLE];
  for (const trip of tripsOf(list.shoppingList)) {
    if (trip.title) lines.push("", `— ${trip.title.toLocaleUpperCase("fr-FR")} —`);
    lines.push(...groupLines(trip.groups));
  }
  if (list.pantry.length > 0) {
    lines.push(
      "",
      "À VÉRIFIER DANS TES PLACARDS",
      ...list.pantry.map((l) => `- ${l.name} : ${formatQuantity(l.needed, l.unit)}`),
    );
  }
  lines.push("", `Total estimé : ${euros(list.total)}`, `Menu complet : ${menuUrl}`);
  return lines.join("\n");
}

/** Liens de secours quand le partage natif n'existe pas (ordinateur, vieux navigateurs). */
export function shareLinks(text: string) {
  const t = encodeURIComponent(text);
  return {
    whatsapp: `https://wa.me/?text=${t}`,
    // « ?&body= » est compris par iOS comme par Android.
    sms: `sms:?&body=${t}`,
    email: `mailto:?subject=${encodeURIComponent("Mes courses de la semaine")}&body=${t}`,
  };
}
