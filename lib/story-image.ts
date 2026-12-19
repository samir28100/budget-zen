import { PLATES } from "@/components/generator/plate";
import type { Family } from "@/lib/generator/types";

/**
 * Image du menu au format story (1080 × 1920), dessinée dans un <canvas> du navigateur :
 * aucune donnée n'est envoyée à un serveur. Couleurs et polices de la marque.
 */

export interface StoryDish {
  when: string;
  name: string;
  family: Family;
  /** Colonne de droite : temps de préparation (le prix par personne est déjà en tête). */
  price: string;
  meals: string;
}

export interface StoryData {
  headline: string; // « 34,77 € »
  perPerson: string; // « 1,24 € par personne et par repas »
  details: string; // « 14 repas pour 2 adultes · 5 sessions de cuisine »
  dishes: StoryDish[];
  more: number; // plats non affichés
}

const W = 1080;
const H = 1920;
const COLORS = {
  paper: "#FBF8F1",
  green: "#2E7D5B",
  dark: "#1F5C43",
  yellow: "#F2B705",
  mint: "#E3F4EC",
  ink: "#1F2937",
  gray: "#4B5563",
};

function fontVar(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].replace(/\s*\S*$/, "") + "…";
    return kept;
  }
  return lines;
}

function drawPlate(
  ctx: CanvasRenderingContext2D,
  family: Family,
  cx: number,
  cy: number,
  size: number,
) {
  const p = PLATES[family] ?? PLATES.soupe;
  const r = size / 2;
  ctx.save();
  ctx.shadowColor = "rgba(31,41,55,.25)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = "#FFFDF8";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#FBF6EC";
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
  ctx.fill();
  const inner = r * 0.7;
  const x0 = cx - inner;
  const y0 = cy - inner;
  const s = inner * 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = p.base;
  ctx.fillRect(x0, y0, s, s);
  for (const [x, y, w, h, color, radius, rot] of p.blobs) {
    const bw = (w / 100) * s;
    const bh = (h / 100) * s;
    ctx.save();
    ctx.translate(x0 + (x / 100) * s + bw / 2, y0 + (y / 100) * s + bh / 2);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.fillStyle = color;
    ctx.beginPath();
    if (radius.includes("%")) ctx.ellipse(0, 0, bw / 2, bh / 2, 0, 0, Math.PI * 2);
    else ctx.roundRect(-bw / 2, -bh / 2, bw, bh, Math.min(bw, bh) / 3);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function renderStory(data: StoryData): Promise<Blob> {
  const display = fontVar("--ff-display", "Georgia, serif");
  const body = fontVar("--ff-body", "system-ui, sans-serif");
  const hand = fontVar("--ff-hand", "cursive");
  await Promise.all(
    [`500 190px ${display}`, `600 44px ${display}`, `700 40px ${body}`, `600 64px ${hand}`].map(
      (f) => document.fonts.load(f).catch(() => []),
    ),
  );
  const logo = await loadImage("/brand/tenir-le-mois-logo.svg");

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = COLORS.mint;
  ctx.beginPath();
  ctx.arc(W + 100, 100, 380, 0, Math.PI * 2);
  ctx.fill();

  const left = 84;
  ctx.textBaseline = "alphabetic";
  ctx.save();
  ctx.translate(left, 160);
  ctx.rotate(-0.05);
  ctx.fillStyle = COLORS.green;
  ctx.font = `600 64px ${hand}`;
  ctx.fillText("ma semaine de repas", 0, 0);
  ctx.restore();

  ctx.fillStyle = COLORS.dark;
  ctx.font = `500 190px ${display}`;
  ctx.fillText(data.headline, left - 6, 360);

  ctx.font = `700 46px ${body}`;
  const pw = ctx.measureText(data.perPerson).width;
  ctx.fillStyle = COLORS.yellow;
  ctx.beginPath();
  ctx.roundRect(left - 8, 400, pw + 36, 72, 18);
  ctx.fill();
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(data.perPerson, left + 10, 452);

  ctx.fillStyle = COLORS.gray;
  ctx.font = `500 30px ${body}`;
  ctx.fillText(data.details, left, 530);

  // Carte des plats.
  const cardTop = 590;
  const cardBottom = 1680;
  ctx.fillStyle = COLORS.dark;
  ctx.beginPath();
  ctx.roundRect(left, cardTop, W - left * 2, cardBottom - cardTop, 56);
  ctx.fill();

  const rows = data.dishes.length + (data.more > 0 ? 0.5 : 0);
  const gap = 20;
  const pad = 40;
  const rowH = Math.min(
    200,
    (cardBottom - cardTop - pad * 2 - gap * (data.dishes.length - 1)) / rows,
  );
  const plate = Math.min(150, rowH - 30);
  data.dishes.forEach((d, i) => {
    const y = cardTop + pad + i * (rowH + gap);
    ctx.fillStyle = "rgba(255,255,255,.07)";
    ctx.beginPath();
    ctx.roundRect(left + 28, y, W - left * 2 - 56, rowH, 36);
    ctx.fill();
    drawPlate(ctx, d.family, left + 28 + 18 + plate / 2, y + rowH / 2, plate);
    const tx = left + 28 + 18 + plate + 32;
    const priceRight = W - left - 28 - 28;
    ctx.textAlign = "right";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 38px ${body}`;
    ctx.fillText(d.price, priceRight, y + rowH / 2 + 2);
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.font = `500 24px ${body}`;
    ctx.fillText(d.meals, priceRight, y + rowH / 2 + 36);
    const priceWidth = 150;
    const twoLines = rowH >= 140;
    const maxW = priceRight - priceWidth - tx;
    let size = twoLines && rowH < 170 ? 36 : 44;
    ctx.textAlign = "left";
    ctx.font = `600 ${size}px ${display}`;
    // Sur une seule ligne, on réduit un peu la police avant de couper le nom.
    while (!twoLines && size > 30 && ctx.measureText(d.name).width > maxW) {
      size -= 2;
      ctx.font = `600 ${size}px ${display}`;
    }
    const lh = Math.round(size * 1.12);
    const lines = wrap(ctx, d.name, maxW, twoLines ? 2 : 1);
    const blockH = 32 + lines.length * lh;
    let ty = y + (rowH - blockH) / 2 + 26;
    ctx.fillStyle = COLORS.yellow;
    ctx.font = `700 26px ${body}`;
    ctx.fillText(d.when.toUpperCase(), tx, ty);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `600 ${size}px ${display}`;
    for (const l of lines) {
      ty += lh;
      ctx.fillText(l, tx, ty);
    }
  });
  if (data.more > 0) {
    ctx.fillStyle = "rgba(255,255,255,.85)";
    ctx.font = `600 30px ${body}`;
    ctx.textAlign = "center";
    ctx.fillText(
      `+ ${data.more} autre${data.more > 1 ? "s" : ""} plat${data.more > 1 ? "s" : ""} dans le menu`,
      W / 2,
      cardBottom - pad - 10,
    );
    ctx.textAlign = "left";
  }

  // Pied : logo et adresse du site.
  if (logo) {
    const h = 104;
    const w = (logo.naturalWidth / logo.naturalHeight || 238 / 58) * h;
    ctx.drawImage(logo, left, 1730, w, h);
  }
  ctx.textAlign = "right";
  ctx.fillStyle = COLORS.dark;
  ctx.font = `700 44px ${body}`;
  ctx.fillText("tenirlemois.fr", W - left, 1776);
  ctx.fillStyle = COLORS.gray;
  ctx.font = `500 24px ${body}`;
  ctx.fillText("Génère ton menu gratuit", W - left, 1814);
  ctx.fillText("Prix moyens estimés", W - left, 1846);

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Image impossible à créer"))),
      "image/png",
    ),
  );
}

/** Partage natif sur mobile si possible, sinon téléchargement du fichier. */
export async function shareOrDownload(
  blob: Blob,
  filename: string,
): Promise<"shared" | "downloaded" | "cancelled"> {
  const file = new File([blob], filename, { type: "image/png" });
  if (typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: "Mon menu de la semaine",
        text: "Mon menu de la semaine, trouvé sur tenirlemois.fr",
      });
      return "shared";
    } catch (error) {
      if ((error as DOMException)?.name === "AbortError") return "cancelled";
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return "downloaded";
}
