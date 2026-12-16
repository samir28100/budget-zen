"use server";

import { recordVisit } from "@/lib/menu-counter";

/**
 * Appelé une fois par arrivée sur le site. Ne reçoit rien et ne lit rien (ni IP, ni en-tête,
 * ni cookie) : il ajoute 1 au total des visites, c'est tout.
 */
export async function countVisit(): Promise<void> {
  try {
    await recordVisit();
  } catch (error) {
    console.error("[compteur] Visite non comptée", error);
  }
}
