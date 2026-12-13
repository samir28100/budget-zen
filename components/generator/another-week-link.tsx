"use client";

import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { encodeInput, randomSeed, type GeneratorInput } from "@/lib/generator";

/** Sur la page /menu/[code] : ouvre une autre semaine avec les mêmes réglages. */
export function AnotherWeekLink({ input }: { input: GeneratorInput }) {
  const router = useRouter();
  return (
    <Button
      variant="accent"
      onClick={() => router.push(`/menu/${encodeInput({ ...input, seed: randomSeed() })}`)}
    >
      <RefreshCw aria-hidden /> Générer une autre semaine
    </Button>
  );
}
