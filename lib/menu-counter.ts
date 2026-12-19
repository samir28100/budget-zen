import "server-only";

/**
 * Compteurs publics : menus générés (générateur de la semaine + plan fin de mois) et visites.
 *
 * Ce qui est stocké dans Redis, et rien d'autre :
 * - `compteur:visites` : le nombre total de visites ;
 * - `compteur:menus` : un nombre total ;
 * - `compteur:menus:<type>` : le même nombre, par outil (pour ta curiosité, pas affiché) ;
 * - `compteur:menus:jour:<AAAA-MM-JJ>` pendant 8 jours : le nombre de menus du jour (heure de
 *   Paris), pour afficher « X menus générés ces 7 derniers jours » ;
 * - `compteur:vu:<type>:<graine>` pendant 24 h : la graine aléatoire du menu (un nombre tiré au
 *   hasard dans le navigateur), pour ne compter qu'une fois le même menu (double clic, envoi
 *   répété). Ni IP, ni cookie, ni identifiant, ni réglages du menu.
 *
 * La base est une Redis branchée via la Marketplace Vercel. Deux façons de s'y connecter :
 * - REDIS_URL (Redis Cloud, celle du site) : connexion directe avec @redis/client ;
 * - KV_REST_API_URL + KV_REST_API_TOKEN (Upstash) : API REST, un simple fetch.
 */

export const MENU_KINDS = ["semaine", "fin-de-mois"] as const;
export type MenuKind = (typeof MENU_KINDS)[number];

/** En dessous de ce nombre, on n'affiche rien. */
export const COUNTER_THRESHOLD = 300;
/** Menus des 7 derniers jours : en dessous de ce nombre, on n'affiche rien. */
export const WEEK_THRESHOLD = 20;
/** Durée de vie d'un compteur du jour : 7 jours affichés + 1 de marge. */
export const DAY_TTL_SECONDS = 8 * 24 * 60 * 60;
export const DAY_KEY_PREFIX = "compteur:menus:jour:";
/** Durée pendant laquelle une même graine n'est comptée qu'une fois. */
export const DEDUPE_SECONDS = 24 * 60 * 60;

export const TOTAL_KEY = "compteur:menus";
export const VISITS_KEY = "compteur:visites";

/** Exécute une commande Redis (ex. ["INCR", "clé"]) et renvoie sa réponse. */
export type RedisRunner = (command: (string | number)[]) => Promise<unknown>;

export type RedisConfig =
  { kind: "rest"; url: string; token: string } | { kind: "tcp"; url: string };

/**
 * REDIS_URL : base Redis Cloud de la Marketplace Vercel (connexion directe).
 * KV_REST_API_URL / KV_REST_API_TOKEN (ou UPSTASH_REDIS_REST_*) : base Upstash (API REST).
 * Si les deux existent, l'API REST est préférée (pas de connexion à garder ouverte).
 */
export function readRedisConfig(
  env: Record<string, string | undefined> = process.env,
): RedisConfig | null {
  const restUrl = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  if (restUrl && token) return { kind: "rest", url: restUrl.replace(/\/+$/, ""), token };
  if (env.REDIS_URL) return { kind: "tcp", url: env.REDIS_URL };
  return null;
}

const TIMEOUT_MS = 3000;

export function restRunner(
  config: { url: string; token: string },
  fetchImpl: typeof fetch = fetch,
): RedisRunner {
  return async (command) => {
    const res = await fetchImpl(config.url, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(command),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`Redis a répondu ${res.status}`);
    const data = (await res.json()) as { result?: unknown; error?: string };
    if (data.error) throw new Error(data.error);
    return data.result;
  };
}

/** Une seule connexion par instance de serveur, rouverte si elle tombe. */
let tcpClient: Promise<import("@redis/client").RedisClientType> | null = null;

function withTimeout<T>(promise: Promise<T>): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Redis ne répond pas")), TIMEOUT_MS).unref?.(),
    ),
  ]);
}

export function tcpRunner(url: string): RedisRunner {
  return async (command) => {
    if (!tcpClient) {
      tcpClient = (async () => {
        const { createClient } = await import("@redis/client");
        const client = createClient({
          url,
          socket: { connectTimeout: TIMEOUT_MS, reconnectStrategy: false },
        }) as import("@redis/client").RedisClientType;
        client.on("error", (error) => console.error("[compteur] Connexion Redis", error));
        client.on("end", () => {
          tcpClient = null;
        });
        await client.connect();
        return client;
      })().catch((error) => {
        tcpClient = null;
        throw error;
      });
    }
    const client = await withTimeout(tcpClient);
    return withTimeout(client.sendCommand(command.map(String)));
  };
}

function defaultRunner(): RedisRunner | null {
  const config = readRedisConfig();
  if (!config) return null;
  return config.kind === "rest" ? restRunner(config) : tcpRunner(config.url);
}

/** Une graine de menu : un entier entre 0 et 0xffffff, écrit en base 36 côté navigateur. */
export function isValidSeedKey(key: unknown): key is string {
  return typeof key === "string" && /^[0-9a-z]{1,5}$/.test(key) && parseInt(key, 36) <= 0xffffff;
}

export function isMenuKind(kind: unknown): kind is MenuKind {
  return typeof kind === "string" && (MENU_KINDS as readonly string[]).includes(kind);
}

/** Le nombre à afficher, ou null s'il ne faut rien afficher (base absente, erreur, sous le seuil). */
export function counterToDisplay(
  count: number | null,
  threshold: number = COUNTER_THRESHOLD,
): number | null {
  if (count === null || !Number.isFinite(count) || count < threshold) return null;
  return Math.floor(count);
}

const parisDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Clé du compteur du jour, à l'heure de Paris : compteur:menus:jour:2026-12-19. */
export function dayKey(date: Date): string {
  return `${DAY_KEY_PREFIX}${parisDay.format(date)}`;
}

/** Les clés des 7 derniers jours, aujourd'hui compris. */
export function lastSevenDayKeys(now: Date): string[] {
  return Array.from({ length: 7 }, (_, i) => dayKey(new Date(now.getTime() - i * 86400000)));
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

/**
 * Pose la marque « déjà vu » si elle n'existe pas, et seulement dans ce cas augmente les
 * compteurs. Tout se fait en un seul aller-retour, de façon atomique.
 */
const RECORD_SCRIPT = `
if redis.call('SET', KEYS[1], '1', 'NX', 'EX', ARGV[1]) then
  redis.call('INCR', KEYS[3])
  if redis.call('INCR', KEYS[4]) == 1 then redis.call('EXPIRE', KEYS[4], ARGV[2]) end
  return redis.call('INCR', KEYS[2])
end
return 0`;

/** Compte un menu. Renvoie true s'il a été compté, false s'il l'était déjà ou si la base manque. */
export async function recordMenu(
  kind: MenuKind,
  seedKey: string,
  { runner = defaultRunner(), now = new Date() }: { runner?: RedisRunner | null; now?: Date } = {},
): Promise<boolean> {
  if (!runner || !isMenuKind(kind) || !isValidSeedKey(seedKey)) return false;
  const result = await runner([
    "EVAL",
    RECORD_SCRIPT,
    4,
    `compteur:vu:${kind}:${seedKey}`,
    TOTAL_KEY,
    `${TOTAL_KEY}:${kind}`,
    dayKey(now),
    DEDUPE_SECONDS,
    DAY_TTL_SECONDS,
  ]);
  return Number(result) > 0;
}

/**
 * Compte une visite : un simple +1 sur un total. Aucune information n'est reçue ni stockée
 * (pas de clé par personne, pas d'IP, pas de cookie). C'est le navigateur qui décide qu'il s'agit
 * d'une arrivée sur le site (voir components/layout/visit-beacon.tsx).
 */
export async function recordVisit({
  runner = defaultRunner(),
}: { runner?: RedisRunner | null } = {}): Promise<boolean> {
  if (!runner) return false;
  await runner(["INCR", VISITS_KEY]);
  return true;
}

export interface PublicCounts {
  menus: number | null;
  visits: number | null;
  /** Menus générés ces 7 derniers jours (aujourd'hui compris). */
  menusWeek: number | null;
}

/**
 * Lit les deux totaux en une seule requête. null pour chacun si la base n'est pas configurée
 * ou ne répond pas.
 */
export async function readCounts({
  runner = defaultRunner(),
  now = new Date(),
}: { runner?: RedisRunner | null; now?: Date } = {}): Promise<PublicCounts> {
  const none = { menus: null, visits: null, menusWeek: null };
  if (!runner) return none;
  try {
    const result = await runner(["MGET", TOTAL_KEY, VISITS_KEY, ...lastSevenDayKeys(now)]);
    if (!Array.isArray(result)) return none;
    const toNumber = (v: unknown) => {
      if (v === null || v === undefined) return 0;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };
    const days = result.slice(2).map(toNumber);
    const menusWeek = days.some((n) => n === null)
      ? null
      : days.reduce<number>((s, n) => s + (n ?? 0), 0);
    return { menus: toNumber(result[0]), visits: toNumber(result[1]), menusWeek };
  } catch (error) {
    console.error("[compteur] Lecture impossible", error);
    return none;
  }
}
