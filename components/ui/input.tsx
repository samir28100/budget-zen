import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type = "text", ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "border-input text-foreground placeholder:text-zen-gray focus-visible:border-ring focus-visible:outline-ring aria-invalid:border-destructive h-11 w-full rounded-xl border bg-white px-4 text-base focus-visible:outline-2 focus-visible:outline-offset-1 disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
