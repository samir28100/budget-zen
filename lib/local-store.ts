"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Petite mémoire sur l'appareil (stockage local), sans cookie ni compte. Si le stockage est
 * indisponible (navigation privée stricte, quota plein), la valeur reste en mémoire tant que
 * la page est ouverte.
 */
const EVENT = "tlm-local-store";
const memory = new Map<string, string>();

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

/** Une liste d'identifiants gardée sur l'appareil (ex. « J'ai déjà » : sel, huile, riz…). */
export function useStoredList(key: string): [string[], (next: string[]) => void] {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  let list: string[] = [];
  try {
    const value: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(value)) list = value.filter((v): v is string => typeof v === "string");
  } catch {
    list = [];
  }
  const set = useCallback(
    (next: string[]) => {
      const text = JSON.stringify([...new Set(next)]);
      memory.set(key, text);
      try {
        window.localStorage.setItem(key, text);
      } catch {
        // Gardé en mémoire seulement.
      }
      window.dispatchEvent(new Event(EVENT));
    },
    [key],
  );
  return [list, set];
}
