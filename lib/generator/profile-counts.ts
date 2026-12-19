/** Profils des adultes, sans dépendance lourde : importable côté client. */
import type { GeneratorInput, Profile } from "./types";

export const PROFILE_LABELS: Record<Profile, string> = {
  normal: "Normal",
  big: "Gros appétit",
  sport: "Sportif",
};

export interface ProfileCounts {
  normal: number;
  big: number;
  sport: number;
}

/** Combien d'adultes ont chaque profil. Ancien réglage « gros appétit » = tous les adultes. */
export function profileCounts(
  input: Pick<GeneratorInput, "adults" | "profiles" | "bigAppetite">,
): ProfileCounts {
  const big = input.profiles?.big ?? (input.bigAppetite ? input.adults : 0);
  const sport = input.profiles?.sport ?? 0;
  return { normal: Math.max(0, input.adults - big - sport), big, sport };
}

/** « profil sportif », « 1 sportif + 1 normal »… (vide si tout le monde est en profil normal). */
export function profileSummary(input: Pick<GeneratorInput, "adults" | "profiles" | "bigAppetite">) {
  const c = profileCounts(input);
  const kinds = (["normal", "big", "sport"] as const).filter((k) => c[k] > 0);
  if (kinds.length === 1) {
    if (kinds[0] === "normal") return "profil normal";
    return `profil ${kinds[0] === "big" ? "gros appétit" : "sportif"}`;
  }
  const word = { normal: "normal", big: "gros appétit", sport: "sportif" } as const;
  return kinds.map((k) => `${c[k]} ${word[k]}`).join(" + ");
}
