import { renderToBuffer } from "@react-pdf/renderer";
import { decodeInput, generateWeek } from "@/lib/generator";
import { MenuPdf } from "@/lib/pdf/menu-pdf";
import { site } from "@/lib/site";

/** PDF du menu et de la liste de courses, calculé à partir du code du menu. */
export async function GET(_req: Request, ctx: RouteContext<"/menu/[code]/pdf">) {
  const { code } = await ctx.params;
  const input = decodeInput(code);
  if (!input) return new Response("Menu introuvable", { status: 404 });
  const result = generateWeek(input);
  if (!result.ok) return new Response("Menu introuvable", { status: 404 });

  const url = new URL(`/menu/${code}`, site.url).toString();
  const pdf = await renderToBuffer(<MenuPdf result={result} url={url} />);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="liste-de-courses-${input.budget}-euros.pdf"`,
      "cache-control": "public, max-age=86400, s-maxage=31536000, immutable",
      "x-robots-tag": "noindex",
    },
  });
}
