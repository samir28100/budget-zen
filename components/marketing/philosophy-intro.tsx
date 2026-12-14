import Link from "next/link";
import { ArrowRight, Dumbbell, Megaphone, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";

const pillars = [
  {
    icon: Scale,
    title: "Ce n'est pas une question de salaire",
    text: "On peut gagner peu et mettre de côté, gagner bien et crouler sous les crédits. Ce qui compte, c'est l'écart entre ce qui rentre et ce qui sort, et qui le décide.",
  },
  {
    icon: Megaphone,
    title: "Tout est fait pour te faire dépenser",
    text: "Paiement en 3 fois, abonnement à 1 €, « 2 achetés, 1 offert » : des pros conçoivent ces pièges. Les connaître, c'est déjà s'en protéger.",
  },
  {
    icon: Dumbbell,
    title: "La discipline, ça se construit",
    text: "Les premières semaines piquent, il faut se faire un peu violence. Puis la liste, le budget fixe et le virement automatique deviennent des réflexes.",
  },
];

export function PhilosophyIntro() {
  return (
    <section aria-labelledby="philosophie-titre" className="container-zen py-16">
      <p className="text-zen-green-dark text-sm font-bold tracking-wide uppercase">
        Notre philosophie
      </p>
      <h2 id="philosophie-titre" className="mt-2 max-w-3xl text-3xl sm:text-4xl">
        Économiser, c'est dur. Et ça marche.
      </h2>
      <p className="text-zen-ink mt-3 max-w-2xl text-lg">
        Pas d'astuce miracle ici : une méthode simple, de la discipline, et des résultats qui se
        voient à la fin du mois.
      </p>
      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {pillars.map(({ icon: Icon, title, text }) => (
          <li key={title} className="bg-zen-cream/70 rounded-2xl p-6">
            <Icon className="text-zen-green-dark size-7" aria-hidden />
            <h3 className="mt-4 text-lg">{title}</h3>
            <p className="text-zen-ink mt-2 text-[0.95rem]">{text}</p>
          </li>
        ))}
      </ul>
      <Button asChild variant="link" className="mt-6 px-0">
        <Link href="/philosophie">
          Lire notre philosophie <ArrowRight aria-hidden />
        </Link>
      </Button>
    </section>
  );
}
