"use client";

import * as React from "react";
import { Slider as SliderPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

function Slider({ className, ...props }: React.ComponentProps<typeof SliderPrimitive.Root>) {
  const thumbs = (props.value ?? props.defaultValue ?? [0]).length;
  return (
    <SliderPrimitive.Root
      className={cn("relative flex w-full touch-none items-center py-3 select-none", className)}
      {...props}
    >
      <SliderPrimitive.Track className="bg-zen-mint relative h-2.5 w-full grow overflow-hidden rounded-full">
        <SliderPrimitive.Range className="bg-primary absolute h-full" />
      </SliderPrimitive.Track>
      {Array.from({ length: thumbs }, (_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-label={props["aria-label"]}
          className="border-primary shadow-soft focus-visible:outline-ring block size-7 rounded-full border-4 bg-white transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-110"
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
