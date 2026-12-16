import type { Progressi } from "../logica/progressi";

export const CHIAVE = "platino.progressi.v1";

// Legge i progressi dal dispositivo. Se mancano o sono rovinati, parte da zero.
export function caricaProgressi(): Progressi {
  try {
    const dati: unknown = JSON.parse(localStorage.getItem(CHIAVE) ?? "{}");
    if (dati && typeof dati === "object" && !Array.isArray(dati)) return dati as Progressi;
  } catch {
    // memoria non disponibile o JSON rotto
  }
  return {};
}

// Salva i progressi sul dispositivo. Se la memoria non è disponibile, non blocca l'app.
export function salvaProgressi(p: Progressi): void {
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(p));
  } catch {
    // memoria piena o non disponibile
  }
}
