"use client";

import { useEffect } from "react";
import { countVisit } from "@/app/actions/count-visit";

/**
 * Compte une visite quand on arrive sur le site depuis l'extérieur (lien, moteur de recherche,
 * adresse tapée). Les changements de page à l'intérieur du site ne recomptent pas, puisque ce
 * composant reste monté. Rien n'est écrit dans le navigateur : ni cookie, ni stockage local.
 */
export function isArrival(referrer: string, host: string): boolean {
  if (!referrer) return true;
  try {
    return new URL(referrer).host !== host;
  } catch {
    return true;
  }
}

export function VisitBeacon() {
  useEffect(() => {
    if (!isArrival(document.referrer, window.location.host)) return;
    void countVisit().catch(() => {});
  }, []);
  return null;
}
