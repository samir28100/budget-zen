import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const {
  COUNTER_THRESHOLD,
  counterToDisplay,
  formatCounter,
  isMenuKind,
  isValidSeedKey,
  readCounts,
  dayKey,
  lastSevenDayKeys,
  WEEK_THRESHOLD,
  recordVisit,
  restRunner,
  tcpRunner,
  readRedisConfig,
  recordMenu,
} = await import("@/lib/menu-counter");

const config = { url: "https://exemple.upstash.io", token: "jeton" };

/** Faux Redis REST : garde les commandes reçues et renvoie `result`. */
function fakeRedis(result: unknown, ok = true) {
  const calls: { url: string; init: RequestInit; command: unknown[] }[] = [];
  const fetchImpl = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init!, command: JSON.parse(String(init!.body)) });
    return new Response(JSON.stringify({ result }), { status: ok ? 200 : 500 });
  }) as unknown as typeof fetch;
  return { calls, fetchImpl };
}

describe("seuil d'affichage", () => {
  it("n'affiche rien sous 300, ni sans base", () => {
    expect(COUNTER_THRESHOLD).toBe(300);
    expect(counterToDisplay(null)).toBeNull();
    expect(counterToDisplay(0)).toBeNull();
    expect(counterToDisplay(299)).toBeNull();
    expect(counterToDisplay(300)).toBe(300);
    expect(counterToDisplay(1248)).toBe(1248);
    expect(counterToDisplay(Number.NaN)).toBeNull();
  });

  it("formate le nombre à la française", () => {
    expect(formatCounter(1248)).toBe("1\u00a0248");
  });
});

describe("validation des entrées", () => {
  it("n'accepte que les deux outils", () => {
    expect(isMenuKind("semaine")).toBe(true);
    expect(isMenuKind("fin-de-mois")).toBe(true);
    expect(isMenuKind("autre")).toBe(false);
    expect(isMenuKind(undefined)).toBe(false);
  });

  it("n'accepte qu'une graine de menu en base 36", () => {
    expect(isValidSeedKey((0xffffff).toString(36))).toBe(true);
    expect(isValidSeedKey("0")).toBe(true);
    expect(isValidSeedKey("")).toBe(false);
    expect(isValidSeedKey("zzzzz")).toBe(false); // au-delà de 0xffffff
    expect(isValidSeedKey("1.2.3.4")).toBe(false);
    expect(isValidSeedKey("ABC")).toBe(false);
    expect(isValidSeedKey(42)).toBe(false);
  });
});

describe("configuration", () => {
  it("lit les variables de la Marketplace Vercel ou celles d'Upstash", () => {
    expect(readRedisConfig({})).toBeNull();
    expect(
      readRedisConfig({ KV_REST_API_URL: "https://a.upstash.io/", KV_REST_API_TOKEN: "t" }),
    ).toEqual({ kind: "rest", url: "https://a.upstash.io", token: "t" });
    expect(
      readRedisConfig({
        UPSTASH_REDIS_REST_URL: "https://b.upstash.io",
        UPSTASH_REDIS_REST_TOKEN: "u",
      }),
    ).toEqual({ kind: "rest", url: "https://b.upstash.io", token: "u" });
    expect(readRedisConfig({ REDIS_URL: "redis://default:mdp@hote:1234" })).toEqual({
      kind: "tcp",
      url: "redis://default:mdp@hote:1234",
    });
  });
});

describe("recordMenu", () => {
  it("envoie une seule commande, avec seulement l'outil et la graine", async () => {
    const { calls, fetchImpl } = fakeRedis(301);
    expect(await recordMenu("semaine", "abc", { runner: restRunner(config, fetchImpl) })).toBe(
      true,
    );
    expect(calls).toHaveLength(1);
    const [cmd, , nKeys, seen, total, perKind, day, ttl, dayTtl] = calls[0].command;
    expect(cmd).toBe("EVAL");
    expect(nKeys).toBe(4);
    expect(seen).toBe("compteur:vu:semaine:abc");
    expect(total).toBe("compteur:menus");
    expect(perKind).toBe("compteur:menus:semaine");
    expect(day).toMatch(/^compteur:menus:jour:\d{4}-\d{2}-\d{2}$/);
    expect(ttl).toBe(86400);
    expect(dayTtl).toBe(8 * 86400);
    expect((calls[0].init.headers as Record<string, string>).Authorization).toBe("Bearer jeton");
  });

  it("ne compte pas deux fois le même menu", async () => {
    const { fetchImpl } = fakeRedis(0);
    expect(await recordMenu("fin-de-mois", "abc", { runner: restRunner(config, fetchImpl) })).toBe(
      false,
    );
  });

  it("ne fait rien sans base ou avec des entrées invalides", async () => {
    const { calls, fetchImpl } = fakeRedis(1);
    expect(await recordMenu("semaine", "abc", { runner: null })).toBe(false);
    expect(
      await recordMenu("semaine", "pas une graine", { runner: restRunner(config, fetchImpl) }),
    ).toBe(false);
    expect(
      await recordMenu("autre" as unknown as "semaine", "abc", {
        runner: restRunner(config, fetchImpl),
      }),
    ).toBe(false);
    expect(calls).toHaveLength(0);
  });
});

describe("recordVisit", () => {
  it("ajoute 1 au total des visites, sans rien envoyer d'autre", async () => {
    const { calls, fetchImpl } = fakeRedis(42);
    expect(await recordVisit({ runner: restRunner(config, fetchImpl) })).toBe(true);
    expect(calls.map((c) => c.command)).toEqual([["INCR", "compteur:visites"]]);
  });

  it("ne fait rien sans base", async () => {
    const { calls } = fakeRedis(1);
    expect(await recordVisit({ runner: null })).toBe(false);
    expect(calls).toHaveLength(0);
  });
});

// Test contre un vrai serveur Redis, lancé seulement si REDIS_TEST_URL est défini
// (ex. REDIS_TEST_URL=redis://127.0.0.1:6379 npm test). Base vidée avant le test : n'utilise
// jamais l'URL de production.
describe.skipIf(!process.env.REDIS_TEST_URL)("connexion directe REDIS_URL", () => {
  it("compte les menus une fois, les visites, et relit les totaux", async () => {
    const runner = tcpRunner(process.env.REDIS_TEST_URL!);
    await runner(["FLUSHDB"]);
    expect(await recordMenu("semaine", "abc", { runner })).toBe(true);
    expect(await recordMenu("semaine", "abc", { runner })).toBe(false);
    expect(await recordMenu("fin-de-mois", "abc", { runner })).toBe(true);
    expect(await recordVisit({ runner })).toBe(true);
    expect(await readCounts({ runner })).toEqual({ menus: 2, visits: 1, menusWeek: 2 });
    expect(Number(await runner(["TTL", "compteur:vu:semaine:abc"]))).toBeGreaterThan(86000);
    expect(Number(await runner(["TTL", dayKey(new Date())]))).toBeGreaterThan(8 * 86000);
    expect(await runner(["KEYS", "*"])).toHaveLength(7); // 2 marques « déjà vu », 3 totaux de menus, 1 du jour, 1 total de visites
  });
});

describe("readCounts", () => {
  it("lit les totaux et les 7 derniers jours en une seule requête", async () => {
    const now = new Date("2026-12-19T12:00:00Z");
    const { calls, fetchImpl } = fakeRedis(["1248", "9876", "5", "10", null, "3", "0", "1", "2"]);
    expect(await readCounts({ runner: restRunner(config, fetchImpl), now })).toEqual({
      menus: 1248,
      visits: 9876,
      menusWeek: 21,
    });
    expect(calls).toHaveLength(1);
    expect(calls[0].command).toEqual([
      "MGET",
      "compteur:menus",
      "compteur:visites",
      ...lastSevenDayKeys(now),
    ]);
  });

  it("compte les jours à l'heure de Paris", () => {
    expect(dayKey(new Date("2026-12-19T23:30:00Z"))).toBe("compteur:menus:jour:2026-12-20");
    expect(lastSevenDayKeys(new Date("2026-12-19T12:00:00Z"))).toEqual([
      "compteur:menus:jour:2026-12-19",
      "compteur:menus:jour:2026-12-18",
      "compteur:menus:jour:2026-12-17",
      "compteur:menus:jour:2026-12-16",
      "compteur:menus:jour:2026-12-15",
      "compteur:menus:jour:2026-12-14",
      "compteur:menus:jour:2026-12-13",
    ]);
  });

  it("n'affiche les menus de la semaine qu'à partir de 20", () => {
    expect(WEEK_THRESHOLD).toBe(20);
    expect(counterToDisplay(19, WEEK_THRESHOLD)).toBeNull();
    expect(counterToDisplay(42, WEEK_THRESHOLD)).toBe(42);
  });

  it("renvoie 0 quand rien n'a encore été compté", async () => {
    const { fetchImpl } = fakeRedis([null, null]);
    expect(await readCounts({ runner: restRunner(config, fetchImpl) })).toEqual({
      menus: 0,
      visits: 0,
      menusWeek: 0,
    });
  });

  it("renvoie null si la base manque ou ne répond pas", async () => {
    const { fetchImpl } = fakeRedis(null, false);
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await readCounts({ runner: restRunner(config, fetchImpl) })).toEqual({
      menus: null,
      visits: null,
      menusWeek: null,
    });
    expect(await readCounts({ runner: null })).toEqual({
      menus: null,
      visits: null,
      menusWeek: null,
    });
  });
});
