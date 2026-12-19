import type { CSSProperties } from "react";
import type { Family } from "@/lib/generator/types";
import { cn } from "@/lib/utils";

/**
 * Assiette illustrée, dessinée en CSS (pas de photo) : une palette par famille de plats.
 * Chaque tache : [gauche %, haut %, largeur %, hauteur %, couleur, arrondi, rotation °].
 */
export type Blob = [number, number, number, number, string, string, number];

const LEAF = "50% 0";
export const PLATES: Record<Family, { base: string; blobs: Blob[] }> = {
  soupe: {
    base: "#e48a3c",
    blobs: [
      [18, 22, 13, 13, "#8cc152", "3px", 12],
      [60, 18, 12, 12, "#8cc152", "3px", -20],
      [40, 62, 12, 12, "#8cc152", "3px", 30],
      [70, 58, 11, 11, "#f36f21", "3px", 8],
      [28, 46, 11, 11, "#f36f21", "3px", -12],
      [36, 20, 11, 7, "#f5ecd7", "50%", 20],
      [62, 40, 11, 7, "#f5ecd7", "50%", -30],
      [20, 66, 11, 7, "#f5ecd7", "50%", 10],
      [74, 30, 15, 6, "#f4cf7a", "4px", 35],
      [44, 48, 15, 6, "#f4cf7a", "4px", 70],
      [46, 10, 5, 5, "#3f8f3a", "50%", 0],
    ],
  },
  legumineuses: {
    base: "#efa62e",
    blobs: [
      [-12, 10, 58, 82, "#fbf6ea", "50%", 0],
      [4, 30, 6, 4, "#efe7d4", "50%", 20],
      [12, 48, 6, 4, "#efe7d4", "50%", -20],
      [56, 30, 30, 6, "#fff3dc", "6px", -15],
      [52, 60, 26, 5, "#fff3dc", "6px", 10],
      [62, 18, 7, 5, "#3f9b48", LEAF, 30],
      [76, 44, 7, 5, "#3f9b48", LEAF, -40],
      [70, 72, 7, 5, "#3f9b48", LEAF, 10],
      [82, 60, 5, 5, "#c0392b", "50%", 0],
    ],
  },
  "riz-cereales": {
    base: "#e8cd8b",
    blobs: [
      [22, 20, 11, 11, "#d49a48", "50%", 0],
      [38, 30, 11, 11, "#d49a48", "50%", 0],
      [62, 24, 11, 11, "#d49a48", "50%", 0],
      [30, 62, 11, 11, "#d49a48", "50%", 0],
      [56, 56, 11, 11, "#d49a48", "50%", 0],
      [46, 42, 16, 9, "#f07a2a", "5px", 25],
      [18, 42, 15, 9, "#f07a2a", "5px", -30],
      [40, 70, 14, 10, "#86bd57", "6px", -15],
      [72, 62, 13, 9, "#86bd57", "6px", 40],
    ],
  },
  pates: {
    base: "#f3d28a",
    blobs: [
      [0, 26, 100, 3, "#e0b45f", "3px", -12],
      [0, 44, 100, 3, "#e0b45f", "3px", 8],
      [0, 62, 100, 3, "#e0b45f", "3px", -6],
      [0, 78, 100, 3, "#e0b45f", "3px", 14],
      [24, 24, 52, 48, "#c0392b", "50%", 0],
      [34, 34, 8, 7, "#8e2c1f", "50%", 0],
      [52, 30, 9, 7, "#8e2c1f", "50%", 0],
      [44, 50, 9, 8, "#8e2c1f", "50%", 0],
      [44, 18, 12, 8, "#3e9b4a", LEAF, -20],
    ],
  },
  viande: {
    base: "#f3d28a",
    blobs: [
      [0, 30, 100, 3, "#e0b45f", "3px", -10],
      [0, 60, 100, 3, "#e0b45f", "3px", 10],
      [14, 18, 72, 64, "#c64a32", "50%", 0],
      [26, 28, 20, 20, "#7d2a1c", "50%", 0],
      [52, 26, 20, 20, "#7d2a1c", "50%", 0],
      [38, 52, 20, 20, "#7d2a1c", "50%", 0],
      [62, 52, 7, 5, "#3e9b4a", LEAF, 30],
      [22, 54, 7, 5, "#3e9b4a", LEAF, -30],
    ],
  },
  volaille: {
    base: "#f1dfb0",
    blobs: [
      [14, 52, 22, 18, "#e9b949", "40%", 20],
      [60, 62, 22, 18, "#e9b949", "40%", -30],
      [30, 72, 20, 16, "#dfa93a", "40%", 60],
      [16, 16, 48, 30, "#b8682e", "50% 50% 45% 45%", -25],
      [40, 34, 46, 28, "#a65a26", "50% 50% 45% 45%", 20],
      [24, 22, 14, 8, "#d48a45", "50%", -25],
      [60, 16, 7, 5, "#3f8f3a", LEAF, 30],
      [84, 54, 6, 4, "#3f8f3a", LEAF, 50],
    ],
  },
  poisson: {
    base: "#fbf6ea",
    blobs: [
      [10, 30, 56, 34, "#f6ead2", "40% 60% 60% 40%", -10],
      [14, 34, 46, 26, "#efe1c4", "40% 60% 60% 40%", -10],
      [58, 50, 30, 30, "#f6d55c", "50%", 0],
      [64, 56, 18, 18, "#fbe99a", "50%", 0],
      [30, 70, 8, 5, "#3f9b48", LEAF, 20],
      [20, 18, 7, 5, "#3f9b48", LEAF, -30],
      [66, 20, 14, 14, "#e0a800", "50%", 0],
    ],
  },
  oeufs: {
    base: "#f6d55c",
    blobs: [
      [8, 8, 84, 84, "#f4c542", "50%", 0],
      [30, 26, 14, 10, "#86bd57", "6px", 20],
      [56, 40, 14, 10, "#86bd57", "6px", -30],
      [36, 60, 14, 10, "#86bd57", "6px", 10],
      [62, 64, 9, 9, "#c0392b", "50%", 0],
      [22, 46, 9, 9, "#c0392b", "50%", 0],
      [50, 18, 9, 9, "#f2e8c9", "50%", 0],
    ],
  },
  "gratin-four": {
    base: "#f0c66a",
    blobs: [
      [10, 12, 80, 76, "#e6b04e", "30%", 0],
      [22, 22, 12, 9, "#b8772a", "50%", 0],
      [52, 30, 14, 9, "#b8772a", "50%", 0],
      [34, 54, 12, 9, "#b8772a", "50%", 0],
      [62, 60, 12, 8, "#b8772a", "50%", 0],
      [40, 36, 10, 7, "#c98b33", "50%", 0],
      [70, 22, 6, 4, "#3f8f3a", LEAF, 30],
    ],
  },
  "salade-complete": {
    base: "#9ccf6e",
    blobs: [
      [10, 14, 34, 28, "#7cb342", LEAF, 30],
      [54, 12, 36, 28, "#8bc34a", LEAF, -20],
      [12, 54, 36, 28, "#8bc34a", LEAF, -40],
      [50, 52, 36, 30, "#7cb342", LEAF, 20],
      [36, 34, 26, 26, "#fbf6ea", "50%", 0],
      [42, 40, 14, 14, "#f6c342", "50%", 0],
      [20, 40, 12, 12, "#e5604d", "50%", 0],
      [70, 40, 12, 12, "#e5604d", "50%", 0],
    ],
  },
  "galette-tarte": {
    base: "#e9c17a",
    blobs: [
      [6, 6, 88, 88, "#d9a654", "50%", 0],
      [14, 14, 72, 72, "#f4dc8f", "50%", 0],
      [30, 30, 12, 8, "#86bd57", "6px", 20],
      [54, 44, 12, 8, "#86bd57", "6px", -20],
      [36, 58, 10, 10, "#c98b33", "50%", 0],
      [58, 24, 10, 10, "#c98b33", "50%", 0],
    ],
  },
};

export function Plate({
  family,
  size = 120,
  className,
}: {
  family: Family;
  size?: number;
  className?: string;
}) {
  const p = PLATES[family] ?? PLATES.soupe;
  return (
    <span
      aria-hidden
      className={cn("relative block shrink-0 rounded-full bg-[#fffdf8]", className)}
      style={{
        width: size,
        height: size,
        boxShadow: "0 10px 30px rgb(31 41 55 / .18), inset 0 0 0 1px rgb(31 41 55 / .06)",
      }}
    >
      <span
        className="absolute inset-[7%] rounded-full bg-[#fbf6ec]"
        style={{ boxShadow: "inset 0 2px 6px rgb(31 41 55 / .10)" }}
      />
      <span
        className="absolute inset-[15%] overflow-hidden rounded-full"
        style={{ background: p.base }}
      >
        {p.blobs.map(([x, y, w, h, color, radius, rot], i) => {
          const style: CSSProperties = {
            left: `${x}%`,
            top: `${y}%`,
            width: `${w}%`,
            height: `${h}%`,
            background: color,
            borderRadius: radius,
            transform: `rotate(${rot}deg)`,
            boxShadow: w > 40 ? undefined : "0 1px 1px rgb(0 0 0 / .18)",
          };
          return <span key={i} className="absolute" style={style} />;
        })}
        <span
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 32% 28%, rgb(255 255 255 / .28), transparent 45%)",
          }}
        />
      </span>
    </span>
  );
}

/** Couleurs des plats dans le planning et la barre du budget (claires et franches). */
export const DISH_COLORS = [
  { accent: "#f4a259", tint: "#fde6d2" },
  { accent: "#f6d55c", tint: "#fcf1c4" },
  { accent: "#b8a1e3", tint: "#ece5f8" },
  { accent: "#ef8a7a", tint: "#fbdcd6" },
  { accent: "#8fc1a9", tint: "#dcefe6" },
  { accent: "#8cc4ec", tint: "#ddeefa" },
  { accent: "#e8b4d4", tint: "#f8e4f0" },
];
