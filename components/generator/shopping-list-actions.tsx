"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Copy, Mail, MessageCircle, MessageSquareText, Printer, Send, X } from "lucide-react";
import { formatQuantity } from "@/lib/format";
import { formatEuros } from "@/lib/utils";
import { site } from "@/lib/site";
import {
  packsToBuy,
  shareLinks,
  shoppingListText,
  tripsOf,
  type ShareableList,
} from "@/lib/generator/shopping-text";
import { Button } from "@/components/ui/button";

/** Classe posée sur <html> le temps d'imprimer la liste : seule la feuille reste à l'impression. */
const PRINT_CLASS = "tlm-print-list";
const noSubscribe = () => () => {};

/** Partage natif seulement sur téléphone et tablette : sur ordinateur, les liens sont plus clairs. */
function canShareNatively() {
  return typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches;
}

/** « Envoyer ma liste », « Copier », « Imprimer / PDF », en haut de la liste de courses. */
export function ShoppingListActions({ list, code }: { list: ShareableList; code: string }) {
  const [links, setLinks] = useState(false);
  const [copied, setCopied] = useState<"idle" | "ok" | "error">("idle");
  const mounted = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  // Lien du menu sur l'adresse ouverte (production, aperçu) : lu au clic, jamais au rendu serveur.
  const getText = () => shoppingListText(list, `${window.location.origin}/menu/${code}`);

  useEffect(() => {
    if (copied !== "ok") return;
    const t = setTimeout(() => setCopied("idle"), 2500);
    return () => clearTimeout(t);
  }, [copied]);

  useEffect(() => {
    const done = () => document.documentElement.classList.remove(PRINT_CLASS);
    window.addEventListener("afterprint", done);
    return () => {
      window.removeEventListener("afterprint", done);
      done();
    };
  }, []);

  async function send() {
    if (canShareNatively()) {
      try {
        await navigator.share({ title: "Mes courses de la semaine", text: getText() });
        return;
      } catch (e) {
        // Partage annulé par la personne : on ne fait rien de plus.
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    setLinks((v) => !v);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(getText());
      setCopied("ok");
    } catch {
      setCopied("error");
    }
  }

  function print() {
    document.documentElement.classList.add(PRINT_CLASS);
    window.print();
  }

  const urls = links ? shareLinks(getText()) : null;
  const linkClass =
    "border-border text-zen-green-dark hover:bg-zen-mint/60 inline-flex min-h-11 items-center gap-2 rounded-full border bg-white px-4 text-sm font-semibold";

  return (
    <div className="mb-5">
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3">
        <Button
          type="button"
          onClick={send}
          aria-expanded={links}
          aria-controls="liste-envoi"
          className="col-span-2 sm:col-span-1"
        >
          <Send aria-hidden /> Envoyer ma liste
        </Button>
        <Button type="button" variant="outline" onClick={copy}>
          <Copy aria-hidden /> Copier
        </Button>
        <Button type="button" variant="outline" onClick={print}>
          <Printer aria-hidden /> Imprimer / PDF
        </Button>
      </div>
      <p aria-live="polite" className="text-zen-green-dark mt-2 min-h-5 text-sm font-semibold">
        {copied === "ok" && "Liste copiée ✓"}
        {copied === "error" &&
          "La copie n'a pas marché sur cet appareil. Essaie « Envoyer ma liste »."}
      </p>
      {urls && (
        <div
          id="liste-envoi"
          className="bg-zen-cream mt-1 rounded-2xl p-4"
          role="group"
          aria-label="Envoyer ma liste"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-zen-ink text-sm font-semibold">Envoyer ma liste par :</p>
            <button
              type="button"
              onClick={() => setLinks(false)}
              className="text-zen-gray -m-2 flex size-11 items-center justify-center"
              aria-label="Fermer"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
          <div className="mt-1 flex flex-wrap gap-2">
            <a href={urls.whatsapp} target="_blank" rel="noopener noreferrer" className={linkClass}>
              <MessageCircle className="size-4" aria-hidden /> WhatsApp
            </a>
            <a href={urls.sms} className={linkClass}>
              <MessageSquareText className="size-4" aria-hidden /> SMS
            </a>
            <a href={urls.email} className={linkClass}>
              <Mail className="size-4" aria-hidden /> E-mail
            </a>
          </div>
        </div>
      )}
      {mounted && createPortal(<PrintSheet list={list} />, document.body)}
    </div>
  );
}

/** La feuille d'impression : invisible à l'écran, seule chose imprimée par « Imprimer / PDF ». */
function PrintSheet({ list }: { list: ShareableList }) {
  const trips = tripsOf(list.shoppingList);
  return (
    <div className="tlm-print-sheet" aria-hidden>
      <h1>Mes courses de la semaine</h1>
      {trips.map((trip, t) => (
        <div key={t}>
          {trip.title && <h2 className="tlm-print-trip">{trip.title}</h2>}
          <div className="tlm-print-cols">
            {trip.groups.map((g) => (
              <section key={g.aisle}>
                <h3>{g.label}</h3>
                <ul>
                  {g.lines.map((l) => (
                    <li key={`${l.ingredientId}-${l.trip ?? 0}`}>
                      <span className="tlm-print-box" />
                      <span className="tlm-print-name">{l.name}</span>
                      <span className="tlm-print-qty">{packsToBuy(l.packs, l.packLabel)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {t === trips.length - 1 && list.pantry.length > 0 && (
              <section>
                <h3>À vérifier dans tes placards</h3>
                <ul>
                  {list.pantry.map((l) => (
                    <li key={l.ingredientId}>
                      <span className="tlm-print-box" />
                      <span className="tlm-print-name">{l.name}</span>
                      <span className="tlm-print-qty">{formatQuantity(l.needed, l.unit)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      ))}
      <p className="tlm-print-total">Total estimé : {formatEuros(list.total)}</p>
      <footer>
        {/* eslint-disable-next-line @next/next/no-img-element -- image d'impression, sans optimisation */}
        <img src="/brand/tenir-le-mois-symbole.svg" alt="" width={22} height={23} />
        <span>Tenir le mois · {site.domain}</span>
        <span className="tlm-print-note">Prix moyens estimés, vérifie en rayon.</span>
      </footer>
    </div>
  );
}
