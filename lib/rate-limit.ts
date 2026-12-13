import "server-only";

/**
 * Limiteur simple en mémoire (fenêtre glissante d'une heure).
 * Sur Vercel, chaque instance a sa propre mémoire : c'est une première barrière, pas une garantie.
 * Pour un vrai blocage des abus, active aussi les règles de pare-feu de Vercel (Firewall >
 * Rate limiting) ou ajoute un captcha comme Cloudflare Turnstile.
 */
const WINDOW_MS = 60 * 60 * 1000;
const hits = new Map<string, number[]>();

export function isRateLimited(key: string, max: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 10_000) hits.clear(); // évite que la mémoire grossisse sans fin
  return false;
}
