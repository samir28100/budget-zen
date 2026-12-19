import { renderToBuffer } from "@react-pdf/renderer";
import { decodeInput, generateWeek } from "@/lib/generator";
import { MenuPdf } from "@/lib/pdf/menu-pdf";
import { weekView } from "@/lib/generator/week-extras";
import { site } from "@/lib/site";

/** PDF du menu et de la liste de courses, calculé à partir du code du menu. */
export async function GET(_req: Request, ctx: RouteContext<"/menu/[code]/pdf">) {
  const { code } = await ctx.params;
  const input = decodeInput(code);
  if (!input) return new Response("Menu introuvable", { status: 404 });
  const result = generateWeek(input);
  if (!result.ok) return new Response("Menu introuvable", { status: 404 });

  const url = new URL(`/menu/${code}`, site.url).toString();
  // Semaine complète : la liste du PDF comprend aussi petits-déjeuners, laitages, goûters…
  const view = weekView(result, { fullWeek: input.fullWeek });
  const shown = {
    ...result,
    shoppingList: view.shoppingList,
    pantry: view.pantry,
    total: view.total,
    groceriesTotal: view.groceriesTotal,
    pantryTotal: view.pantryTotal,
    remaining: Math.round((input.budget - view.total) * 100) / 100,
  };
  const pdf = await renderToBuffer(<MenuPdf result={shown} url={url} />);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="liste-de-courses-${input.budget}-euros.pdf"`,
      "cache-control": "public, max-age=86400, s-maxage=31536000, immutable",
      "x-robots-tag": "noindex",
    },
  });
}
