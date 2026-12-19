import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { GeneratorSuccess } from "@/lib/generator/types";
import { formatPeople, formatQuantity } from "@/lib/format";
import { formatEuros } from "@/lib/utils";

/** Les polices PDF standard ne connaissent pas les espaces fines de Intl : on les remplace. */
const t = (s: string) => s.replace(/[  ]/g, " ");
const eur = (n: number) => t(formatEuros(n));

const green = "#2E7D5B";
const ink = "#2b2b2b";
const gray = "#6b6b6b";

const s = StyleSheet.create({
  page: { padding: 36, fontSize: 10, fontFamily: "Helvetica", color: ink, lineHeight: 1.35 },
  brand: { fontSize: 9, color: green, fontFamily: "Helvetica-Bold", letterSpacing: 1 },
  title: {
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
    color: green,
    marginTop: 4,
    lineHeight: 1.2,
  },
  sub: { color: gray, marginTop: 6 },
  stats: { flexDirection: "row", marginTop: 10, gap: 8 },
  stat: { flex: 1, backgroundColor: "#E3F2EA", borderRadius: 6, padding: 8 },
  statValue: { fontSize: 13, fontFamily: "Helvetica-Bold", color: green },
  h2: { fontSize: 14, fontFamily: "Helvetica-Bold", color: green, marginTop: 16, marginBottom: 6 },
  aisle: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: green,
    paddingBottom: 2,
    marginTop: 8,
  },
  aisleLabel: { fontFamily: "Helvetica-Bold" },
  line: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 3,
    borderBottomWidth: 0.5,
    borderBottomColor: "#dddddd",
  },
  box: {
    width: 9,
    height: 9,
    borderWidth: 1,
    borderColor: gray,
    borderRadius: 2,
    marginRight: 6,
    marginTop: 1.5,
  },
  lineName: { flex: 1 },
  small: { fontSize: 8.5, color: gray },
  price: { width: 50, textAlign: "right", fontFamily: "Helvetica-Bold" },
  total: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    fontFamily: "Helvetica-Bold",
  },
  day: {
    flexDirection: "row",
    paddingVertical: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: "#dddddd",
  },
  dayLabel: { width: 70, fontFamily: "Helvetica-Bold", color: green },
  meal: { flex: 1 },
  pantry: { backgroundColor: "#FDF6DC", borderRadius: 6, padding: 8, marginTop: 12 },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 36,
    right: 36,
    fontSize: 8,
    color: gray,
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

export function MenuPdf({ result, url }: { result: GeneratorSuccess; url: string }) {
  const { input } = result;
  return (
    <Document title={`Ma liste de courses - Tenir le mois`} author="Tenir le mois" language="fr">
      <Page size="A4" style={s.page}>
        <Text style={s.brand}>TENIR LE MOIS</Text>
        <Text style={s.title}>Ma liste de courses pour {eur(input.budget).replace(",00", "")}</Text>
        <Text style={s.sub}>
          {t(formatPeople(input.adults, input.children))},{" "}
          {input.mode === "batch" ? "en batch cooking" : "en mode express"}
        </Text>
        <View style={s.stats}>
          <View style={s.stat}>
            <Text style={s.statValue}>{eur(result.total)}</Text>
            <Text style={s.small}>total estimé</Text>
          </View>
          <View style={s.stat}>
            <Text style={s.statValue}>{eur(result.remaining)}</Text>
            <Text style={s.small}>restent sur ton budget</Text>
          </View>
        </View>

        <Text style={s.h2}>La liste, rayon par rayon</Text>
        {result.shoppingList.map((g) => (
          <View key={g.aisle} wrap={false}>
            <View style={s.aisle}>
              <Text style={s.aisleLabel}>{t(g.label)}</Text>
              <Text style={s.aisleLabel}>{eur(g.subtotal)}</Text>
            </View>
            {g.lines.map((l) => (
              <View key={`${l.ingredientId}-${l.trip ?? 0}`} style={s.line}>
                <View style={s.box} />
                <View style={s.lineName}>
                  <Text>
                    {t(l.name)}
                    {l.trip === 1 ? " (courses du jeudi)" : ""}
                  </Text>
                  <Text style={s.small}>
                    {l.packs} × {t(l.packLabel)} · utilisé : {t(formatQuantity(l.needed, l.unit))}
                  </Text>
                </View>
                <Text style={s.price}>{eur(l.cost)}</Text>
              </View>
            ))}
          </View>
        ))}
        <View style={s.total}>
          <Text>Total des courses</Text>
          <Text>{eur(result.groceriesTotal)}</Text>
        </View>

        {result.pantry.length > 0 && (
          <View style={s.pantry} wrap={false}>
            <Text style={s.aisleLabel}>À vérifier dans tes placards</Text>
            <Text style={s.small}>Rachète-les uniquement s'il n'y en a plus.</Text>
            <Text style={{ marginTop: 4 }}>{result.pantry.map((l) => t(l.name)).join(" · ")}</Text>
          </View>
        )}

        <Text style={s.h2} break>
          Le menu de la semaine
        </Text>
        {result.days.map((d) => (
          <View key={d.day} style={s.day} wrap={false}>
            <Text style={s.dayLabel}>{d.label}</Text>
            <View style={s.meal}>
              {d.meals.map((m) => (
                <Text key={`${m.slot.day}-${m.slot.meal}`}>
                  <Text style={{ fontFamily: "Helvetica-Bold" }}>
                    {m.slot.meal === "lunch" ? "Midi" : "Soir"} :{" "}
                  </Text>
                  {t(m.recipeName)}
                  {m.isLeftover ? " (restes)" : ` · ${m.minutes} min`}
                </Text>
              ))}
            </View>
          </View>
        ))}
        <Text style={[s.small, { marginTop: 10 }]}>
          Les recettes détaillées sont sur ta page : {url}
        </Text>

        <View style={s.footer} fixed>
          <Text>Tenir le mois · tenirlemois.fr · Prix moyens estimés, vérifie en rayon.</Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}
