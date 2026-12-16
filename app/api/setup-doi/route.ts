import { connection, NextResponse } from "next/server";

/**
 * Route TEMPORAIRE (preview uniquement) : crée le modèle d'email de double opt-in dans Brevo
 * avec la clé déjà stockée dans Vercel, puis renvoie son ID. Ne renvoie jamais la clé.
 * À supprimer une fois BREVO_DOI_TEMPLATE_ID renseigné.
 */

const API = "https://api.brevo.com/v3";
const NAME = "Double opt-in liste de courses";

const html = `<!DOCTYPE html>
<html lang="fr"><body style="margin:0;padding:0;background:#f6f3ee;font-family:Arial,Helvetica,sans-serif;color:#2b2b2b;">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">Confirme ton email pour recevoir ta liste de courses</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f3ee;padding:32px 16px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:12px;padding:32px;">
<tr><td style="font-size:16px;line-height:1.6;">
<p style="margin:0 0 16px;">Salut !</p>
<p style="margin:0 0 24px;">Tu viens de t'inscrire sur Tenir le mois. Clique juste ici pour confirmer ton adresse, et tu retrouves tout de suite ton menu et ta liste de courses.</p>
<p style="margin:0 0 24px;text-align:center;">
<a href="{{ doubleoptin }}" style="display:inline-block;background:#2f6b4f;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:8px;">Je confirme et j'ouvre ma liste</a>
</p>
<p style="margin:0 0 16px;font-size:14px;color:#666;">Si ce n'est pas toi, ignore simplement ce mail.</p>
<p style="margin:0;">Sam</p>
</td></tr></table>
</td></tr></table>
</body></html>`;

export async function GET() {
  await connection();
  if (process.env.VERCEL_ENV === "production") {
    return NextResponse.json({ error: "désactivé en production" }, { status: 404 });
  }
  const key = process.env.BREVO_API_KEY;
  if (!key) return NextResponse.json({ error: "BREVO_API_KEY absente" }, { status: 500 });
  const headers = {
    "api-key": key,
    "content-type": "application/json",
    accept: "application/json",
  };

  const list = await fetch(`${API}/smtp/templates?limit=100`, { headers, cache: "no-store" });
  if (!list.ok) {
    const b = (await list.json().catch(() => ({}))) as { message?: string; code?: string };
    return NextResponse.json(
      { step: "list", status: list.status, code: b.code, message: b.message },
      { status: 502 },
    );
  }
  const existing = (
    (await list.json()) as { templates?: { id: number; name: string }[] }
  ).templates?.find((t) => t.name === NAME);
  if (existing) return NextResponse.json({ id: existing.id, created: false });

  const res = await fetch(`${API}/smtp/templates`, {
    method: "POST",
    headers,
    cache: "no-store",
    body: JSON.stringify({
      templateName: NAME,
      subject: "Un clic pour recevoir ta liste de courses",
      sender: { name: "Sam @ Tenir le mois", email: "contact@tenirlemois.fr" },
      replyTo: "contact@tenirlemois.fr",
      htmlContent: html,
      tag: "optin",
      isActive: true,
    }),
  });
  const body = (await res.json().catch(() => ({}))) as {
    id?: number;
    message?: string;
    code?: string;
  };
  if (!res.ok) {
    return NextResponse.json(
      { step: "create", status: res.status, code: body.code, message: body.message },
      { status: 502 },
    );
  }
  return NextResponse.json({ id: body.id, created: true });
}
