"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { isRateLimited } from "@/lib/rate-limit";
import { decodeInput } from "@/lib/generator";
import { readBrevoConfig, requestDoubleOptIn } from "@/lib/brevo";

export interface SubscribeState {
  status: "idle" | "success" | "error";
  message: string;
  /** Valeurs renvoyées pour ne pas vider le formulaire en cas d'erreur. */
  email?: string;
  consent?: boolean;
}

const schema = z.object({
  email: z.email({ error: "Cette adresse email ne semble pas valide." }).max(254),
  source: z.enum(["checklist", "menu"]),
  menuCode: z.string().max(16).optional(),
  consent: z.literal("on", { error: "Coche la case pour accepter de recevoir nos emails." }),
  // Champ invisible : s'il est rempli, c'est un robot.
  website: z.string().max(0).optional(),
});

export async function subscribe(
  _prev: SubscribeState,
  formData: FormData,
): Promise<SubscribeState> {
  const rawEmail = String(formData.get("email") ?? "").trim();
  const keep = { email: rawEmail, consent: formData.get("consent") === "on" };
  const parsed = schema.safeParse({
    email: rawEmail,
    source: formData.get("source"),
    menuCode: formData.get("menuCode") || undefined,
    consent: formData.get("consent") ?? undefined,
    website: formData.get("website") ?? "",
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Formulaire invalide.",
      ...keep,
    };
  }
  const { email, source, menuCode, website } = parsed.data;
  if (website) return { status: "success", message: "Merci !" };

  // Limite anti-abus : quelques demandes par adresse IP et par email sur une période glissante.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue";
  if (isRateLimited(`ip:${ip}`, 5) || isRateLimited(`email:${email.toLowerCase()}`, 3)) {
    return {
      status: "error",
      message: "Trop de demandes d'un coup. Réessaie dans une heure.",
      ...keep,
    };
  }

  const config = readBrevoConfig();
  if (!config) {
    console.warn("[subscribe] Brevo n'est pas configuré (variables BREVO_* manquantes).");
    return {
      status: "error",
      message: "L'envoi d'emails n'est pas encore activé sur le site. Réessaie un peu plus tard.",
      ...keep,
    };
  }

  const attributes: Record<string, string> = {};
  const validMenuCode =
    source === "menu" && menuCode && decodeInput(menuCode) ? menuCode : undefined;
  if (validMenuCode) attributes.MENU_URL = `${config.siteUrl}/menu/${validMenuCode}`;

  try {
    const result = await requestDoubleOptIn(config, {
      email,
      source,
      attributes,
      menuCode: validMenuCode,
    });
    if (!result.ok) {
      console.error("[subscribe] Brevo a refusé la demande", result.status, result.message);
      return {
        status: "error",
        message: "Oups, l'inscription n'a pas fonctionné. Réessaie dans un instant.",
      };
    }
  } catch (error) {
    console.error("[subscribe] Erreur réseau Brevo", error);
    return {
      status: "error",
      message: "Oups, l'inscription n'a pas fonctionné. Réessaie dans un instant.",
    };
  }

  return {
    status: "success",
    message:
      "C'est presque fini : ouvre l'email qu'on vient de t'envoyer et clique sur le lien de confirmation.",
  };
}
