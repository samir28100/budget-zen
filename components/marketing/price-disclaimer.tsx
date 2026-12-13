import { Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { latestPriceMonth } from "@/lib/generator/data";

export function PriceDisclaimer({ className }: { className?: string }) {
  return (
    <p className={cn("text-zen-ink flex items-start gap-2 text-sm", className)}>
      <Info className="text-zen-green mt-0.5 size-4 shrink-0" aria-hidden />
      <span>
        Prix moyens estimés, relevés en {latestPriceMonth()} dans une enseigne discount. Les prix
        varient selon le magasin et la région.
      </span>
    </p>
  );
}
