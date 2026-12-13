"use server";

import { z } from "zod";
import { decodeInput } from "@/lib/generator";
import { readBrevoConfig, requestDoubleOptIn } from "@/lib/brevo";

export interface SubscribeState {
  status: "idle" | "success" | "error";
  message: string;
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
  const parsed = schema.safeParse({
    email: String(formData.get("email") ?? "").trim(),
    source: formData.get("source"),
    menuCode: formData.get("menuCode") || undefined,
    consent: formData.get("consent") ?? undefined,
    website: formData.get("website") ?? "",
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Formulaire invalide." };
  }
  const { email, source, menuCode, website } = parsed.data;
  if (website) return { status: "success", message: "Merci !" };

  const config = readBrevoConfig();
  if (!config) {
    console.warn("[subscribe] Brevo n'est pas configuré (variables BREVO_* manquantes).");
    return {
      status: "error",
      message: "L'envoi d'emails n'est pas encore activé sur le site. Réessaie un peu plus tard.",
    };
  }

  const attributes: Record<string, string> = {};
  if (source === "menu" && menuCode && decodeInput(menuCode)) {
    attributes.MENU_URL = `${config.siteUrl}/menu/${menuCode}`;
  }

  try {
    const result = await requestDoubleOptIn(config, { email, source, attributes });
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
