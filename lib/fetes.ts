/**
 * Jours de fête affichés dans le planning de la semaine (« clin d'œil » + idée de repas de
 * fête petit budget). Dates fixes seulement : pas de calcul de Pâques ou de l'Ascension.
 */
export const FETES: Record<string, { label: string; meal: "lunch" | "dinner" }> = {
  // Le 24 et le 31 : le repas du soir (réveillon). Le 25 et le 1er : le repas de midi.
  "12-24": { label: "🎄 Réveillon de Noël", meal: "dinner" },
  "12-25": { label: "🎄 Joyeux Noël", meal: "lunch" },
  "12-31": { label: "🥂 Réveillon du Nouvel An", meal: "dinner" },
  "01-01": { label: "🥂 Bonne année", meal: "lunch" },
};

/**
 * La semaine que l'on prépare : celle qui commence lundi prochain (ou aujourd'hui si on est
 * lundi). Renvoie les 7 dates, du lundi au dimanche.
 */
export function upcomingWeek(now: Date): Date[] {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekday = (start.getDay() + 6) % 7; // 0 = lundi
  if (weekday !== 0) start.setDate(start.getDate() + (7 - weekday));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

function feteKey(date: Date) {
  return `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** « 🎄 Joyeux Noël », ou null si ce n'est pas un jour de fête. */
export function feteOn(date: Date): string | null {
  return FETES[feteKey(date)]?.label ?? null;
}

/** Le repas de fête de ce jour-là (le soir du réveillon, le midi du 25 et du 1er). */
export function feteMeal(date: Date): "lunch" | "dinner" | null {
  return FETES[feteKey(date)]?.meal ?? null;
}

const dayMonth = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });
const dayMonthLong = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long" });

/** « 21 déc. » */
export function shortDate(date: Date): string {
  return dayMonth.format(date);
}

/** « du 21 au 27 décembre », « du 28 décembre au 3 janvier » */
export function weekRange(days: Date[]): string {
  const first = days[0];
  const last = days[days.length - 1];
  return first.getMonth() === last.getMonth()
    ? `du ${first.getDate()} au ${dayMonthLong.format(last)}`
    : `du ${dayMonthLong.format(first)} au ${dayMonthLong.format(last)}`;
}
