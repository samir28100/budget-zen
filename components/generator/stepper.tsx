"use client";

import { Minus, Plus } from "lucide-react";

interface Props {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

export function Stepper({ id, label, value, min, max, onChange }: Props) {
  return (
    <div
      role="group"
      aria-labelledby={`${id}-label`}
      className="flex items-center justify-between gap-3"
    >
      <span id={`${id}-label`} className="text-zen-ink text-sm font-semibold">
        {label}
      </span>
      <div className="border-input flex items-center gap-1 rounded-full border bg-white p-1">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className="text-zen-green-dark hover:bg-zen-mint inline-flex size-9 items-center justify-center rounded-full disabled:opacity-30"
          aria-label={`Retirer un ${label.toLowerCase().replace(/s$/, "")}`}
        >
          <Minus className="size-4" aria-hidden />
        </button>
        <output aria-live="polite" className="text-zen-ink w-6 text-center text-lg font-bold">
          {value}
        </output>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className="text-zen-green-dark hover:bg-zen-mint inline-flex size-9 items-center justify-center rounded-full disabled:opacity-30"
          aria-label={`Ajouter un ${label.toLowerCase().replace(/s$/, "")}`}
        >
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
