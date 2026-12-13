import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Budget Zen : des menus à ton budget réel";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({
    kicker: "Générateur de menus",
    title: "Ton menu de la semaine, à ton budget réel.",
    footer: "Menus · Liste de courses · Coût par portion",
  });
}
