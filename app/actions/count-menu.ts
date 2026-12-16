"use server";

import { isMenuKind, isValidSeedKey, recordMenu } from "@/lib/menu-counter";

/**
 * Appelé par le navigateur une fois qu'un menu (ou un plan fin de mois) a vraiment été généré.
 * On ne reçoit que le type d'outil et la graine aléatoire du menu : aucune IP n'est lue,
 * aucun cookie n'est posé. Ne renvoie rien : l'affichage ne dépend jamais du compteur.
 */
export async function countMenu(kind: unknown, seedKey: unknown): Promise<void> {
  if (!isMenuKind(kind) || !isValidSeedKey(seedKey)) return;
  try {
    await recordMenu(kind, seedKey);
  } catch (error) {
    console.error("[compteur] Écriture impossible", error);
  }
}
