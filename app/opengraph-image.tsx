import { ImageResponse } from "next/og";
import { OgLogo, loadOgAssets, og, ogContentType, ogFonts, ogSize } from "@/lib/og";
import { site } from "@/lib/site";

export const alt =
  "Tenir le mois : des repas qui tiennent jusqu'à la paie, avec le budget que tu as";
export const size = ogSize;
export const contentType = ogContentType;

/** Image de partage par défaut : le logo sur papier, une note à la main, l'adresse. */
export default async function Image() {
  const assets = await loadOgAssets();

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: og.paper,
        fontFamily: "Sans",
        position: "relative",
      }}
    >
      <OgLogo symbol={assets.symbol} size={92} />
      <div
        style={{
          display: "flex",
          marginTop: 54,
          fontFamily: "Caveat",
          fontSize: 54,
          color: og.green,
          transform: "rotate(-2deg)",
        }}
      >
        des repas jusqu'à la paie, avec ce que tu as vraiment
      </div>
      <div
        style={{
          display: "flex",
          position: "absolute",
          bottom: 40,
          fontSize: 26,
          color: og.ink,
          letterSpacing: 1,
        }}
      >
        {site.domain}
      </div>
    </div>,
    { ...ogSize, fonts: ogFonts(assets) },
  );
}
