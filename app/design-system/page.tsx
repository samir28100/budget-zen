import type { Metadata } from "next";
import { DemoControls } from "./demo-controls";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const colors = [
  { name: "Vert principal", hex: "#2E7D5B", cls: "bg-zen-green" },
  { name: "Vert foncé", hex: "#1F5C43", cls: "bg-zen-green-dark" },
  { name: "Menthe", hex: "#E3F4EC", cls: "bg-zen-mint" },
  { name: "Crème", hex: "#FFF6D6", cls: "bg-zen-cream" },
  { name: "Jaune accent", hex: "#F2B705", cls: "bg-zen-yellow" },
  { name: "Texte", hex: "#1F2937", cls: "bg-zen-ink" },
  { name: "Gris", hex: "#6B7280", cls: "bg-zen-gray" },
];

export default function DesignSystemPage() {
  return (
    <div className="container-zen space-y-14 py-12">
      <header>
        <Badge>Page interne, non indexée</Badge>
        <h1 className="mt-3 text-4xl">Design system Tenir le mois</h1>
        <p className="text-zen-gray mt-2">Couleurs, typographie et composants de base.</p>
      </header>

      <section aria-labelledby="couleurs">
        <h2 id="couleurs" className="text-2xl">
          Couleurs
        </h2>
        <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {colors.map((c) => (
            <li
              key={c.hex}
              className="border-border shadow-soft overflow-hidden rounded-xl border bg-white"
            >
              <div className={`h-20 ${c.cls}`} />
              <div className="p-3 text-sm">
                <p className="font-semibold">{c.name}</p>
                <p className="text-zen-gray">{c.hex}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="typo" className="space-y-3">
        <h2 id="typo" className="text-2xl">
          Typographie (Inter)
        </h2>
        <p className="text-zen-green-dark text-4xl font-extrabold">Tenir le mois</p>
        <p className="text-zen-green-dark text-3xl font-bold">
          Titre H1 : finir le mois sereinement
        </p>
        <p className="text-zen-green-dark text-2xl font-bold">Titre H2 : ton menu de la semaine</p>
        <p className="text-zen-ink text-lg">
          Texte courant : simple, bienveillant et concret. On parle de vrais chiffres, à ton rythme.
        </p>
        <p className="text-zen-gray text-sm">Texte secondaire : prix moyens estimés.</p>
      </section>

      <section aria-labelledby="boutons" className="space-y-4">
        <h2 id="boutons" className="text-2xl">
          Boutons et badges
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button>Génère ton menu</Button>
          <Button variant="accent">Reçois la checklist</Button>
          <Button variant="secondary">Secondaire</Button>
          <Button variant="outline">Contour</Button>
          <Button variant="ghost">Discret</Button>
          <Button variant="link">Lien</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>Végétarien</Badge>
          <Badge variant="cream">Batch cooking</Badge>
          <Badge variant="yellow">1,20 € / portion</Badge>
          <Badge variant="outline">20 min</Badge>
        </div>
      </section>

      <section aria-labelledby="cartes" className="space-y-4">
        <h2 id="cartes" className="text-2xl">
          Cartes et formulaires
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Dahl de lentilles corail</CardTitle>
              <CardDescription>25 min · 4 portions · 0,85 € la portion</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm">Lentilles corail, lait de coco, oignon, carotte, curry.</p>
            </CardContent>
            <CardFooter>
              <Badge>Végétarien</Badge>
              <Badge variant="outline">Sans porc</Badge>
            </CardFooter>
          </Card>
          <Card className="bg-zen-cream">
            <form className="space-y-3">
              <Label htmlFor="demo-email">Ton email</Label>
              <Input
                id="demo-email"
                type="email"
                placeholder="prenom@exemple.fr"
                autoComplete="email"
              />
              <Button type="button" variant="accent" className="w-full">
                Recevoir la checklist
              </Button>
            </form>
          </Card>
        </div>
        <DemoControls />
      </section>
    </div>
  );
}
