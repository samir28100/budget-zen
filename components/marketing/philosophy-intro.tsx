import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const pillars = [
  {
    title: "Le salaire ne fait pas tout",
    text: "Tout le monde connaît quelqu'un qui gagne bien et qui est à découvert le 20. Ce qui compte, c'est l'écart entre ce qui rentre et ce qui sort, et qui décide de cet écart.",
  },
  {
    title: "En face, ce sont des pros",
    text: "Paiement en 3 fois, premier mois à 1 €, « 2 achetés, 1 offert » : des gens sont payés pour inventer ça. Quand tu connais le truc, il marche déjà moins bien sur toi.",
  },
  {
    title: "Les premières semaines piquent",
    text: "Faire une liste et s'y tenir, programmer le virement d'épargne : au début ça coûte. Au bout de deux ou trois mois, tu n'y penses même plus.",
  },
];

export function PhilosophyIntro() {
  return (
    <section aria-labelledby="philosophie-titre" className="container-zen py-20">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
        <div>
          <p className="kicker">ce que je pense</p>
          <h2 id="philosophie-titre" className="mt-2 text-4xl sm:text-5xl">
            Économiser, c'est dur. Je ne vais pas te dire le contraire.
          </h2>
          <p className="text-zen-ink mt-4 max-w-md text-lg">
            Tu ne trouveras pas d'astuce magique ici. Juste une méthode un peu ennuyeuse, qui
            demande des efforts, et qui fonctionne.
          </p>
          <Button asChild variant="link" className="mt-4 px-0">
            <Link href="/philosophie">
              La version longue <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
        <ol className="divide-zen-green/15 border-zen-green/15 divide-y border-y">
          {pillars.map(({ title, text }, i) => (
            <li key={title} className="flex gap-5 py-6">
              <span
                aria-hidden
                className="font-display text-zen-green/70 w-10 shrink-0 text-5xl leading-none font-semibold"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="text-xl">{title}</h3>
                <p className="text-zen-ink mt-1.5">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
