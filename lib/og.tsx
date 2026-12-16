import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

export const og = {
  paper: "#FBF8F1",
  ink: "#1F5C43",
  green: "#2E7D5B",
  text: "#1F2937",
  yellow: "#F2B705",
  mint: "#E3F4EC",
};

/** Polices et symbole, lus une seule fois au moment du build. */
export async function loadOgAssets() {
  "use cache";
  const dir = (p: string) => join(process.cwd(), p);
  const [fraunces, caveat, sans, symbol] = await Promise.all([
    readFile(dir("assets/fonts/Fraunces-SemiBold.ttf"), "base64"),
    readFile(dir("assets/fonts/Caveat-SemiBold.ttf"), "base64"),
    readFile(dir("assets/fonts/InstrumentSans-SemiBold.ttf"), "base64"),
    readFile(dir("assets/brand/tenir-le-mois-symbole.svg"), "base64"),
  ]);
  return { fraunces, caveat, sans, symbol };
}

export function ogFonts(a: Awaited<ReturnType<typeof loadOgAssets>>) {
  return [
    { name: "Fraunces", data: Buffer.from(a.fraunces, "base64"), weight: 600 as const },
    { name: "Caveat", data: Buffer.from(a.caveat, "base64"), weight: 600 as const },
    { name: "Sans", data: Buffer.from(a.sans, "base64"), weight: 600 as const },
  ];
}

/** Trait de feutre jaune, le même que sous « mois » dans le logo. */
export const underlineSvg = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M3 7.2C28 3.6 60 2.6 97 4.6" fill="none" stroke="${og.yellow}" stroke-width="4.5" stroke-linecap="round"/></svg>`,
).toString("base64")}`;

/** Logo horizontal (symbole + mot), à la taille demandée. */
export function OgLogo({ symbol, size }: { symbol: string; size: number }) {
  const h = size * 1.75;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.42 }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- rendu par next/og, pas par le navigateur */}
      <img src={`data:image/svg+xml;base64,${symbol}`} width={(h * 56) / 58} height={h} alt="" />
      <div
        style={{
          display: "flex",
          fontFamily: "Fraunces",
          fontSize: size,
          color: og.ink,
          letterSpacing: -size * 0.02,
          lineHeight: 1,
          paddingBottom: size * 0.12,
        }}
      >
        <span>Tenir le</span>
        <div style={{ display: "flex", position: "relative", marginLeft: size * 0.26 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- rendu par next/og */}
          <img
            src={underlineSvg}
            width={size * 2.05}
            height={size * 0.26}
            style={{ position: "absolute", left: -size * 0.04, bottom: -size * 0.2 }}
            alt=""
          />
          <span>mois</span>
        </div>
      </div>
    </div>
  );
}

/** Image de partage (Open Graph) des articles, recettes et épisodes. */
export async function renderOg({
  kicker,
  title,
  footer,
}: {
  kicker: string;
  title: string;
  footer?: string;
}) {
  const assets = await loadOgAssets();
  const long = title.length > 60;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: og.paper,
        padding: "58px 72px 52px",
        fontFamily: "Sans",
        borderLeft: `18px solid ${og.green}`,
      }}
    >
      <div
        style={{
          display: "flex",
          fontFamily: "Caveat",
          fontSize: 46,
          color: og.green,
          transform: "rotate(-2deg)",
          transformOrigin: "left",
        }}
      >
        {kicker}
      </div>
      <div
        style={{
          display: "flex",
          fontFamily: "Fraunces",
          fontSize: long ? 62 : 74,
          color: og.ink,
          lineHeight: 1.08,
          letterSpacing: -1.2,
          maxWidth: 1000,
        }}
      >
        {title}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <OgLogo symbol={assets.symbol} size={38} />
        {footer ? (
          <div
            style={{
              display: "flex",
              background: og.yellow,
              color: og.text,
              fontSize: 28,
              padding: "12px 26px",
              borderRadius: 10,
              transform: "rotate(-1.5deg)",
              boxShadow: `3px 3px 0 ${og.ink}`,
            }}
          >
            {footer}
          </div>
        ) : (
          <div style={{ display: "flex", fontSize: 26, color: og.green }}>{site.domain}</div>
        )}
      </div>
    </div>,
    { ...ogSize, fonts: ogFonts(assets) },
  );
}
