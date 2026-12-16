import "server-only";

/**
 * Compteurs publics : menus générés (générateur de la semaine + plan fin de mois) et visites.
 *
 * Ce qui est stocké dans Redis, et rien d'autre :
 * - `compteur:visites` : le nombre total de visites ;
 * - `compteur:menus` : un nombre total ;
 * - `compteur:menus:<type>` : le même nombre, par outil (pour ta curiosité, pas affiché) ;
 * - `compteur:vu:<type>:<graine>` pendant 24 h : la graine aléatoire du menu (un nombre tiré au
 *   hasard dans le navigateur), pour ne compter qu'une fois le même menu (double clic, envoi
 *   répété). Ni IP, ni cookie, ni identifiant, ni réglages du menu.
 *
 * La base est une Upstash Redis, branchée via la Marketplace Vercel. On l'appelle par son API
 * REST (un simple fetch) : pas de dépendance en plus.
 */

export const MENU_KINDS = ["semaine", "fin-de-mois"] as const;
export type MenuKind = (typeof MENU_KINDS)[number];

/** En dessous de ce nombre, on n'affiche rien. */
export const COUNTER_THRESHOLD = 300;
/** Durée pendant laquelle une même graine n'est comptée qu'une fois. */
export const DEDUPE_SECONDS = 24 * 60 * 60;

export const TOTAL_KEY = "compteur:menus";
export const VISITS_KEY = "compteur:visites";

export interface RedisConfig {
  url: string;
  token: string;
}

/**
 * La Marketplace Vercel (Upstash) crée KV_REST_API_URL et KV_REST_API_TOKEN. Une base créée
 * directement chez Upstash donne UPSTASH_REDIS_REST_URL et UPSTASH_REDIS_REST_TOKEN. Les deux
 * marchent.
 */
export function readRedisConfig(
  env: Record<string, string | undefined> = process.env,
): RedisConfig | null {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

/** Une graine de menu : un entier entre 0 et 0xffffff, écrit en base 36 côté navigateur. */
export function isValidSeedKey(key: unknown): key is string {
  return typeof key === "string" && /^[0-9a-z]{1,5}$/.test(key) && parseInt(key, 36) <= 0xffffff;
}

export function isMenuKind(kind: unknown): kind is MenuKind {
  return typeof kind === "string" && (MENU_KINDS as readonly string[]).includes(kind);
}

/** Le nombre à afficher, ou null s'il ne faut rien afficher (base absente, erreur, moins de 300). */
export function counterToDisplay(count: number | null): number | null {
  if (count === null || !Number.isFinite(count) || count < COUNTER_THRESHOLD) return null;
  return Math.floor(count);
}

/**
 * 1 248, avec une espace insécable classique : l'espace fine que donne Intl (U+202F) n'existe
 * pas dans Fraunces et le chiffre s'affichait collé (« 1248 »).
 */
export function formatCounter(n: number): string {
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 })
    .format(n)
    .replace(/[\u202f\s]/g, "\u00a0");
}

type Fetch = typeof fetch;

async function redis(
  config: RedisConfig,
  command: (string | number)[],
  fetchImpl: Fetch,
): Promise<unknown> {
  const res = await fetchImpl(config.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  });
  if (!res.ok) throw new Error(`Redis a répondu ${res.status}`);
  const data = (await res.json()) as { result?: unknown; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result;
}

/**
 * Pose la marque « déjà vu » si elle n'existe pas, et seulement dans ce cas augmente les
 * compteurs. Tout se fait en un seul aller-retour, de façon atomique.
 */
const RECORD_SCRIPT = `
if redis.call('SET', KEYS[1], '1', 'NX', 'EX', ARGV[1]) then
  redis.call('INCR', KEYS[3])
  return redis.call('INCR', KEYS[2])
end
return 0`;

/** Compte un menu. Renvoie true s'il a été compté, false s'il l'était déjà ou si la base manque. */
export async function recordMenu(
  kind: MenuKind,
  seedKey: string,
  {
    config = readRedisConfig(),
    fetchImpl = fetch,
  }: { config?: RedisConfig | null; fetchImpl?: Fetch } = {},
): Promise<boolean> {
  if (!config || !isMenuKind(kind) || !isValidSeedKey(seedKey)) return false;
  const result = await redis(
    config,
    [
      "EVAL",
      RECORD_SCRIPT,
      3,
      `compteur:vu:${kind}:${seedKey}`,
      TOTAL_KEY,
      `${TOTAL_KEY}:${kind}`,
      DEDUPE_SECONDS,
    ],
    fetchImpl,
  );
  return Number(result) > 0;
}

/**
 * Compte une visite : un simple +1 sur un total. Aucune information n'est reçue ni stockée
 * (pas de clé par personne, pas d'IP, pas de cookie). C'est le navigateur qui décide qu'il s'agit
 * d'une arrivée sur le site (voir components/layout/visit-beacon.tsx).
 */
export async function recordVisit({
  config = readRedisConfig(),
  fetchImpl = fetch,
}: { config?: RedisConfig | null; fetchImpl?: Fetch } = {}): Promise<boolean> {
  if (!config) return false;
  await redis(config, ["INCR", VISITS_KEY], fetchImpl);
  return true;
}

export interface PublicCounts {
  menus: number | null;
  visits: number | null;
}

/**
 * Lit les deux totaux en une seule requête. null pour chacun si la base n'est pas configurée
 * ou ne répond pas.
 */
export async function readCounts({
  config = readRedisConfig(),
  fetchImpl = fetch,
}: { config?: RedisConfig | null; fetchImpl?: Fetch } = {}): Promise<PublicCounts> {
  const none = { menus: null, visits: null };
  if (!config) return none;
  try {
    const result = await redis(config, ["MGET", TOTAL_KEY, VISITS_KEY], fetchImpl);
    if (!Array.isArray(result)) return none;
    const toNumber = (v: unknown) => {
      if (v === null || v === undefined) return 0;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };
    return { menus: toNumber(result[0]), visits: toNumber(result[1]) };
  } catch (error) {
    console.error("[compteur] Lecture impossible", error);
    return none;
  }
}
