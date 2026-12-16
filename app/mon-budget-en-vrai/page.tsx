import { EpisodeCard } from "@/components/content/article-card";
import { EnConstruction } from "@/components/content/en-construction";
import { PageHeader } from "@/components/layout/page-header";
import { getEpisodes } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { budgetEnVraiEnConstruction } from "@/lib/site";

export const metadata = {
  ...pageMetadata({
    title: "Mon budget en vrai : mes vrais chiffres, chaque mois",
    description:
      "Chaque mois, je montre mon vrai budget : revenus, dépenses, courses, imprévus et ce que j'ai réussi à mettre de côté.",
    path: "/mon-budget-en-vrai",
  }),
  ...(budgetEnVraiEnConstruction ? { robots: { index: false, follow: true } } : {}),
};

export default function EpisodesPage() {
  if (budgetEnVraiEnConstruction) return <EnConstruction rubrique="Mon budget en vrai" />;
  const episodes = getEpisodes();
  return (
    <>
      <PageHeader kicker="tous les mois" title="Mon budget en vrai">
        Une fois par mois, je pose mes vrais chiffres ici : ce qui rentre, ce qui sort, les courses,
        et les mois où ça déraille. Pas un budget parfait, juste le mien.
      </PageHeader>
      <div className="container-zen py-10">
        {episodes.length === 0 ? (
          <p>Le premier épisode arrive bientôt.</p>
        ) : (
          <>
            <h2 className="sr-only">Les épisodes</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {episodes.map((e) => (
                <li key={e.slug}>
                  <EpisodeCard episode={e} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}
