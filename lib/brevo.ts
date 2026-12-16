import "server-only";

/**
 * Appels à l'API Brevo (v3), uniquement côté serveur : la clé ne part jamais dans le navigateur.
 * Variables d'environnement : voir .env.example et le README.
 */
const API = "https://api.brevo.com/v3";

export type SubscribeSource = "checklist" | "menu";

export interface BrevoConfig {
  apiKey: string;
  /** Modèle de confirmation par formulaire : un objet distinct évite de cliquer sur le mauvais mail. */
  templateIds: Record<SubscribeSource, number>;
  listIds: Record<SubscribeSource, number>;
  siteUrl: string;
}

export function readBrevoConfig(): BrevoConfig | null {
  const apiKey = process.env.BREVO_API_KEY;
  const templateId = Number(process.env.BREVO_DOI_TEMPLATE_ID);
  const checklist = Number(process.env.BREVO_LIST_CHECKLIST_ID);
  const menu = Number(process.env.BREVO_LIST_MENU_ID);
  if (!apiKey || !templateId || !checklist || !menu) return null;
  return {
    apiKey,
    templateIds: {
      checklist: templateId,
      menu: Number(process.env.BREVO_DOI_TEMPLATE_MENU_ID) || templateId,
    },
    listIds: { checklist, menu },
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  };
}

/**
 * Double opt-in : Brevo envoie l'email de confirmation (template DOI) et n'ajoute le contact à la
 * liste qu'après le clic. Un automatisme Brevo, déclenché par l'ajout à la liste, envoie ensuite
 * la checklist ou le lien vers la liste de courses (attribut MENU_URL).
 */
export async function requestDoubleOptIn(
  config: BrevoConfig,
  params: {
    email: string;
    source: SubscribeSource;
    attributes?: Record<string, string>;
    /** Code du menu, renvoyé sur la page de confirmation pour afficher le bon lien. */
    menuCode?: string;
  },
): Promise<{ ok: true } | { ok: false; status: number; message: string }> {
  const res = await fetch(`${API}/contacts/doubleOptinConfirmation`, {
    method: "POST",
    headers: {
      "api-key": config.apiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      includeListIds: [config.listIds[params.source]],
      templateId: config.templateIds[params.source],
      redirectionUrl: `${config.siteUrl}/inscription-confirmee?source=${params.source}${
        params.menuCode ? `&menu=${encodeURIComponent(params.menuCode)}` : ""
      }`,
      attributes: { SOURCE: params.source, ...params.attributes },
    }),
    cache: "no-store",
  });
  if (res.ok) return { ok: true };
  const body = (await res.json().catch(() => ({}))) as { message?: string };
  return { ok: false, status: res.status, message: body.message ?? res.statusText };
}
