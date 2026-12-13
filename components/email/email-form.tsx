"use client";

import Link from "next/link";
import { useActionState, useId } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { subscribe, type SubscribeState } from "@/app/actions/subscribe";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface Props {
  source: "checklist" | "menu";
  menuCode?: string;
  submitLabel: string;
  consentLabel: string;
  className?: string;
}

const initial: SubscribeState = { status: "idle", message: "" };

export function EmailForm({ source, menuCode, submitLabel, consentLabel, className }: Props) {
  const [state, action, pending] = useActionState(subscribe, initial);
  const id = useId();

  if (state.status === "success") {
    return (
      <div
        role="status"
        className={cn("bg-zen-mint flex items-start gap-3 rounded-xl p-4", className)}
      >
        <CheckCircle2 className="text-zen-green mt-0.5 size-5 shrink-0" aria-hidden />
        <p className="text-zen-ink">{state.message}</p>
      </div>
    );
  }

  return (
    <form key={state.message} action={action} className={cn("space-y-3", className)} noValidate>
      <input type="hidden" name="source" value={source} />
      {menuCode && <input type="hidden" name="menuCode" value={menuCode} />}
      <div className="hidden" aria-hidden>
        <label htmlFor={`${id}-website`}>Ne remplis pas ce champ</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-email`}>Ton adresse email</Label>
        <Input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="prenom@exemple.fr"
          defaultValue={state.email}
          aria-invalid={state.status === "error" || undefined}
          aria-describedby={state.status === "error" ? `${id}-error` : undefined}
        />
      </div>
      <div className="flex items-start gap-2.5">
        <input
          id={`${id}-consent`}
          name="consent"
          type="checkbox"
          required
          defaultChecked={state.consent}
          className="accent-zen-green mt-0.5 size-5 shrink-0"
        />
        <label htmlFor={`${id}-consent`} className="text-zen-ink text-sm">
          {consentLabel} Tu peux te désinscrire en un clic.{" "}
          <Link href="/confidentialite" className="underline underline-offset-2">
            Confidentialité
          </Link>
        </label>
      </div>
      {state.status === "error" && (
        <p id={`${id}-error`} role="alert" className="text-destructive text-sm font-semibold">
          {state.message}
        </p>
      )}
      <Button type="submit" variant="accent" className="w-full" disabled={pending}>
        <Mail aria-hidden /> {pending ? "Envoi…" : submitLabel}
      </Button>
    </form>
  );
}
