import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ogContentType, ogSize } from "@/lib/og";

export const alt = "Budget Zen : des menus et un budget qui tiennent dans ta vraie vie";
export const size = ogSize;
export const contentType = ogContentType;

/** Image de partage par défaut : logo horizontal centré sur fond menthe. */
async function loadAssets() {
  "use cache";
  const [font, inter, symbol] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/Fredoka-Bold.ttf"), "base64"),
    readFile(join(process.cwd(), "assets/fonts/Inter-SemiBold.ttf"), "base64"),
    readFile(join(process.cwd(), "assets/brand/symbole-og.png"), "base64"),
  ]);
  return { font, inter, symbol };
}

export default async function Image() {
  const { font, inter, symbol } = await loadAssets();
  const fredoka = Buffer.from(font, "base64");
  const symbolHeight = 220;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 44,
        background: "#E3F4EC",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
        <img
          src={`data:image/png;base64,${symbol}`}
          width={Math.round((symbolHeight * 328) / 408)}
          height={symbolHeight}
          alt=""
        />
        <div
          style={{
            display: "flex",
            fontFamily: "Fredoka",
            fontSize: 110,
            lineHeight: 1,
            paddingBottom: 18,
          }}
        >
          <span
            style={{
              color: "#1F5C43",
              textShadow: "0 5px 0 #143F2D, 0 14px 18px rgba(31,92,67,.28)",
            }}
          >
            Budget
          </span>
          <span
            style={{
              color: "#2E7D5B",
              marginLeft: 28,
              textShadow: "0 5px 0 #1A5A3F, 0 14px 18px rgba(31,92,67,.28)",
            }}
          >
            Zen
          </span>
        </div>
      </div>
      <div style={{ display: "flex", fontFamily: "Inter", fontSize: 40, color: "#1F2937" }}>
        Des menus et un budget qui tiennent dans ta vraie vie
      </div>
    </div>,
    {
      ...ogSize,
      fonts: [
        { name: "Fredoka", data: fredoka, weight: 700, style: "normal" },
        { name: "Inter", data: Buffer.from(inter, "base64"), weight: 600, style: "normal" },
      ],
    },
  );
}
