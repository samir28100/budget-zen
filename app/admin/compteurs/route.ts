import { isAuthorized } from "@/lib/admin-auth";
import { formatCounter, readCounts } from "@/lib/menu-counter";

/**
 * Page privée : les compteurs bruts, même sous 300, lus en direct (sans cache).
 * Protégée par le mot de passe de la variable COMPTEURS_MOT_DE_PASSE (Vercel).
 */
export async function GET(request: Request): Promise<Response> {
  const noStore = {
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
  };

  if (!isAuthorized(request.headers.get("authorization"), process.env.COMPTEURS_MOT_DE_PASSE)) {
    return new Response("Accès réservé.", {
      status: 401,
      headers: {
        ...noStore,
        "Content-Type": "text/plain; charset=utf-8",
        "WWW-Authenticate": 'Basic realm="Compteurs", charset="UTF-8"',
      },
    });
  }

  const { menus, visits, menusWeek } = await readCounts();
  const show = (n: number | null) => (n === null ? "indisponible" : formatCounter(n));
  const now = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(new Date());

  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Compteurs</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 28rem; margin: 3rem auto; padding: 0 1.25rem; color: #1f2a24; background: #faf7f2; }
  h1 { font-size: 1.25rem; margin-bottom: 1.5rem; }
  .row { display: flex; justify-content: space-between; align-items: baseline; padding: 1rem 0; border-bottom: 1px solid #e3ddd2; }
  .n { font-size: 2rem; font-weight: 700; }
  p { color: #6b6b6b; font-size: .875rem; margin-top: 1.5rem; }
</style>
</head>
<body>
<h1>Compteurs du site</h1>
<div class="row"><span>Visites</span><span class="n">${show(visits)}</span></div>
<div class="row"><span>Menus générés</span><span class="n">${show(menus)}</span></div>
<div class="row"><span>Menus des 7 derniers jours</span><span class="n">${show(menusWeek)}</span></div>
<p>Chiffres en direct au ${now}. Sur le site public, le total des menus reste caché sous 300, et celui des 7 derniers jours sous 20 (il démarre à 0 le jour de la mise en ligne). Les visites ne sont plus affichées sur le site.</p>
</body>
</html>`;

  return new Response(html, {
    headers: { ...noStore, "Content-Type": "text/html; charset=utf-8" },
  });
}
