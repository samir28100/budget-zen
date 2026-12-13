"use client";

import * as React from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root className={cn("grid gap-2", className)} {...props} />;
}

/** Option en forme de « tuile » cliquable : plus confortable au doigt qu'un petit rond. */
function RadioTile({
  className,
  children,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      className={cn(
        "border-input text-zen-ink hover:bg-zen-mint/40 focus-visible:outline-ring data-[state=checked]:border-primary data-[state=checked]:bg-zen-mint data-[state=checked]:text-zen-green-dark flex min-h-11 items-center justify-center rounded-xl border bg-white px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
        className,
      )}
      {...props}
    >
      {children}
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioTile };
