import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Vérifie un en-tête « Authorization: Basic … » (la fenêtre de connexion du navigateur).
 * Le nom d'utilisateur est ignoré : seul le mot de passe compte. Si aucun mot de passe n'est
 * configuré, la page reste fermée.
 */
export function isAuthorized(header: string | null, expected: string | undefined): boolean {
  if (!expected || !header?.startsWith("Basic ")) return false;
  let decoded: string;
  try {
    decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  } catch {
    return false;
  }
  const password = decoded.slice(decoded.indexOf(":") + 1);
  // Comparaison à durée constante, sur des empreintes de même longueur.
  const a = createHash("sha256").update(password).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}
