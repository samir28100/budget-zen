import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { pageMetadata } from "@/lib/seo";
import {
  BIG_APPETITE_FACTOR,
  SPORT_PROTEIN_FACTOR,
  BONE_IN_POULTRY_PORTION_G,
  EGGS_PER_PORTION,
  LEGUMES_COOKED_PORTION_G,
  MEAT_FISH_PORTION_G,
  STARCH_COOKED_PORTION_G,
  VEGETABLES_PORTION_G,
} from "@/lib/nutrition/references";
import { nutrition } from "@/lib/nutrition";

export const metadata = pageMetadata({
  title: "Comment on calcule les portions",
  description:
    "Les portions des recettes Zen Budget sont des portions adulte, vérifiées avec la table Ciqual de l'Anses et les repères du PNNS : protéines, féculents et légumes à chaque repas.",
  path: "/portions",
});

const fr = (n: number) => n.toLocaleString("fr-FR");
/** Poids cru qui donne une portion de féculents cuits, d'après les rendements Ciqual. */
const rawFor = (id: string) =>
  Math.round(STARCH_COOKED_PORTION_G / (nutrition.ingredients[id].cookedYield ?? 1));
const pastaYield = Math.round(100 * (nutrition.ingredients.pates.cookedYield ?? 1));

const SOURCES = [
  {
    label: "Table de composition nutritionnelle Ciqual 2025 (Anses)",
    href: "https://ciqual.anses.fr/",
    note: "Composition de chaque ingrédient, cru ou cuit, pour 100 g.",
  },
  {
    label: "Les recommandations alimentaires du PNNS (mangerbouger.fr)",
    href: "https://www.mangerbouger.fr/l-essentiel/les-recommandations-sur-l-alimentation-l-activite-physique-et-la-sedentarite",
    note: "Portions de viande, poisson, œufs et légumes, place des féculents et des légumes secs.",
  },
  {
    label: "Repères alimentaires de l'Anses (actualisation des repères du PNNS)",
    href: "https://www.anses.fr/fr/content/lanses-actualise-les-reperes-de-consommations-alimentaires-pour-la-population-francaise",
    note: "Base scientifique des repères repris par le PNNS.",
  },
  {
    label: "GEM-RCN, Recommandation Nutrition (2015), annexe 2.2",
    href: "https://www.economie.gouv.fr/daj/recommandation-nutrition",
    note: "Grammages officiels de la restauration collective, pour les féculents et les légumes secs, que les pages du PNNS ne chiffrent pas.",
  },
];

export default function PortionsPage() {
  return (
    <>
      <PageHeader kicker="la méthode" title="Des portions pour manger à sa faim">
        Un menu pas cher ne doit jamais être un menu radin. Chaque recette est vérifiée pour qu'une
        portion adulte nourrisse vraiment un adulte.
      </PageHeader>
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-6">
        <section>
          <h2 className="text-2xl">Ce que contient chaque repas</h2>
          <p className="mt-3">
            Le PNNS conseille, pour le plat principal, « une bonne portion de légumes et une autre
            de féculents ou de légumes secs », avec de la volaille, du poisson, des œufs ou de la
            viande. Chaque recette du générateur respecte donc trois règles, par portion adulte :
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <strong>Une source de protéines</strong> : environ {fr(MEAT_FISH_PORTION_G)} g de
              viande ou de poisson, ou {EGGS_PER_PORTION} œufs (portion adulte du PNNS), ou{" "}
              {fr(LEGUMES_COOKED_PORTION_G)} g de légumes secs cuits, ou des laitages en quantité
              équivalente. Une cuisse de poulet avec l'os compte pour{" "}
              {fr(BONE_IN_POULTRY_PORTION_G)} g.
            </li>
            <li>
              <strong>Un féculent ou des légumes secs</strong> : {fr(STARCH_COOKED_PORTION_G)} g
              cuits, soit par exemple {rawFor("pates")} g de pâtes crues ou {rawFor("riz")} g de riz
              cru. Le pain et les pâtes à tarte comptent pour ce qu'ils apportent en énergie.
            </li>
            <li>
              <strong>Des légumes</strong> : au moins {fr(VEGETABLES_PORTION_G)} g. Une portion PNNS
              fait 80 à 100 g, et comme nos menus n'ont pas d'entrée, on en met plus.
            </li>
          </ul>
          <p className="mt-3">
            On laisse 10 % de marge, comme les grammages officiels de la restauration collective.
          </p>
        </section>

        <section>
          <h2 className="text-2xl">Comment on vérifie</h2>
          <p className="mt-3">
            Chaque ingrédient est relié à son aliment dans la table Ciqual de l'Anses. Pour les
            pâtes, le riz, la semoule ou les lentilles, on passe du poids cru au poids cuit avec les
            valeurs crues et cuites de Ciqual (100 g de pâtes crues donnent environ {pastaYield} g
            cuites). On calcule aussi l'énergie, les protéines et les fibres de chaque portion, pour
            contrôle, mais on ne les affiche pas : ce site parle de budget, pas de régime.
          </p>
          <p className="mt-3">
            Un test automatique refuse toute recette qui ne remplit pas les trois règles : une
            recette trop légère ne peut pas apparaître dans un menu.
          </p>
        </section>

        <section>
          <h2 className="text-2xl">Gros appétit</h2>
          <p className="mt-3">
            Choisis le profil « Gros appétit » (pour tout le foyer ou pour un seul adulte) : les féculents et les légumes secs passent du
            bas au haut de la fourchette officielle (de 200 à 250 g cuits, soit ×
            {fr(BIG_APPETITE_FACTOR)}), et le prix des courses est recalculé. Pour un appétit encore
            plus grand, ajoute simplement un adulte.
          </p>
        </section>

        <section>
          <h2 className="text-2xl">Sportif</h2>
          <p className="mt-3">
            L&apos;Anses fixe la référence en protéines d&apos;un adulte à 0,83 g par kilo et par jour.
            Pour un sportif entraîné (4 à 5 séances d&apos;au moins une heure par semaine), le besoin
            monte à environ 1,1 g par kilo et par jour (rapport Afssa de 2007 sur les protéines,
            résumé par le Cerin en 2011). Le profil « Sportif » multiplie donc les protéines de
            chaque repas par 1,1 / 0,83, soit × {fr(SPORT_PROTEIN_FACTOR)}, avec les sources les
            moins chères : lentilles, pois chiches, haricots, œufs, poulet, thon, ou un fromage
            blanc nature en accompagnement. Pas de complément : la même source rappelle que
            l&apos;essentiel des protéines doit venir de l&apos;alimentation. Pour un sportif de
            loisir, le besoin ne diffère pas de celui de tout le monde : le profil « Normal »
            suffit.
          </p>
        </section>

        <section>
          <h2 className="text-2xl">Les enfants</h2>
          <p className="mt-3">
            Un enfant compte pour 0,6 portion adulte. Le PNNS indique qu'entre 4 et 6 ans la portion
            est environ la moitié de celle d'un adulte, et qu'elle rejoint celle d'un adulte vers 11
            ans.
          </p>
        </section>

        <section>
          <h2 className="text-2xl">Ce qu'on ne sait pas encore</h2>
          <p className="mt-3">
            Quelques données manquent, et on préfère le dire. La salade, le concombre, le persil et
            le citron sont achetés à la pièce et on ne connaît pas leur poids : ils ne sont pas
            comptés dans les légumes. Le ras el hanout n'existe pas dans Ciqual. Le poids d'un œuf
            et celui d'une tortilla sont estimés (50 g et 40 g) en attendant un relevé.
          </p>
        </section>

        <section>
          <h2 className="text-2xl">Sources</h2>
          <ul className="mt-3 space-y-3">
            {SOURCES.map((s) => (
              <li key={s.href}>
                <a
                  href={s.href}
                  className="text-zen-green-dark font-semibold underline underline-offset-2"
                  rel="noopener"
                >
                  {s.label}
                </a>
                <br />
                <span className="text-zen-ink text-sm">{s.note}</span>
              </li>
            ))}
          </ul>
        </section>

        <Button asChild size="lg">
          <Link href="/#generateur">Faire mon menu de la semaine</Link>
        </Button>
      </div>
    </>
  );
}
