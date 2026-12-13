"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioTile } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { formatEuros } from "@/lib/utils";

export function DemoControls() {
  const [budget, setBudget] = useState([40]);
  return (
    <Card className="space-y-6">
      <div>
        <div className="flex items-baseline justify-between">
          <Label htmlFor="demo-budget">Budget courses de la semaine</Label>
          <span className="text-zen-green-dark text-2xl font-extrabold">
            {formatEuros(budget[0], 0)}
          </span>
        </div>
        <Slider
          id="demo-budget"
          aria-label="Budget courses de la semaine"
          min={20}
          max={120}
          step={5}
          value={budget}
          onValueChange={setBudget}
          className="mt-2"
        />
      </div>
      <RadioGroup defaultValue="express" className="grid-cols-2" aria-label="Temps de cuisine">
        <RadioTile value="express">Express (≤ 20 min)</RadioTile>
        <RadioTile value="batch">Batch cooking</RadioTile>
      </RadioGroup>
      <div className="flex flex-wrap gap-5">
        {["Végétarien", "Sans porc", "Sans lactose"].map((c) => (
          <div key={c} className="flex items-center gap-2">
            <Checkbox id={`demo-${c}`} />
            <Label htmlFor={`demo-${c}`}>{c}</Label>
          </div>
        ))}
      </div>
    </Card>
  );
}
