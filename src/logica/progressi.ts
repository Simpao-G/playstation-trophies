import type { Gioco, Trofeo } from "../data/tipi";
import { passiInOrdine, trofeiInOrdine, type PassoNumerato } from "./guida";

export type Modalita = "zero" | "iniziato";

export type ProgressiGioco = {
  modalita: Modalita;
  passiFatti: string[];
  trofeiPresi: string[];
  modificato: string;
  // Per ogni passo segnato: i trofei che quel tocco ha spuntato (non quelli già presi a mano).
  aggiunti?: Record<string, string[]>;
};

// Progressi di tutti i giochi, per id del gioco.
export type Progressi = Record<string, ProgressiGioco>;

const adesso = (ora?: Date) => (ora ?? new Date()).toISOString();

export function nuoviProgressi(modalita: Modalita, ora?: Date): ProgressiGioco {
  return { modalita, passiFatti: [], trofeiPresi: [], modificato: adesso(ora) };
}

// Segna un passo come fatto (con i suoi trofei) oppure, se è già fatto, lo toglie:
// in quel caso toglie solo i trofei che aveva spuntato lui, non quelli presi a mano.
export function segnaPasso(g: Gioco, p: ProgressiGioco, passoId: string, ora?: Date): ProgressiGioco {
  const passo = passiInOrdine(g).find((x) => x.passo.id === passoId)?.passo;
  const trofeiDelPasso = passo?.trofei ?? [];
  if (p.passiFatti.includes(passoId)) {
    // Progressi salvati prima di questa versione: non sappiamo cosa aveva aggiunto, togliamo tutti i suoi.
    const daTogliere = p.aggiunti?.[passoId] ?? trofeiDelPasso;
    const { [passoId]: _tolto, ...altri } = p.aggiunti ?? {};
    return {
      ...p,
      passiFatti: p.passiFatti.filter((id) => id !== passoId),
      trofeiPresi: p.trofeiPresi.filter((id) => !daTogliere.includes(id)),
      aggiunti: altri,
      modificato: adesso(ora),
    };
  }
  const nuovi = trofeiDelPasso.filter((id) => !p.trofeiPresi.includes(id));
  return {
    ...p,
    passiFatti: [...p.passiFatti, passoId],
    trofeiPresi: [...p.trofeiPresi, ...nuovi],
    aggiunti: { ...p.aggiunti, [passoId]: nuovi },
    modificato: adesso(ora),
  };
}

export function segnaTrofeo(p: ProgressiGioco, trofeoId: string, ora?: Date): ProgressiGioco {
  const trofeiPresi = p.trofeiPresi.includes(trofeoId)
    ? p.trofeiPresi.filter((id) => id !== trofeoId)
    : [...p.trofeiPresi, trofeoId];
  return { ...p, trofeiPresi, modificato: adesso(ora) };
}

// Trofei presi ÷ trofei totali, platino escluso; conta solo gli id che esistono nella guida.
export function percentuale(g: Gioco, p: ProgressiGioco): number {
  const validi = g.trofei.filter((t) => t.tipo !== "platino");
  if (validi.length === 0) return 0;
  const presi = validi.filter((t) => p.trofeiPresi.includes(t.id)).length;
  return Math.floor((presi / validi.length) * 100);
}

export function passoAttuale(g: Gioco, p: ProgressiGioco): PassoNumerato | null {
  return passiInOrdine(g).find((x) => !p.passiFatti.includes(x.passo.id)) ?? null;
}

// Il primo passo non fatto, dopo quello attuale, che ha un avviso mancabile.
export function prossimoMancabile(g: Gioco, p: ProgressiGioco): PassoNumerato | null {
  const attuale = passoAttuale(g, p);
  if (!attuale) return null;
  return (
    passiInOrdine(g).find(
      (x) => x.numero > attuale.numero && x.passo.avviso && !p.passiFatti.includes(x.passo.id),
    ) ?? null
  );
}

export function trofeiMancanti(g: Gioco, p: ProgressiGioco): Trofeo[] {
  return trofeiInOrdine(g).filter((t) => t.tipo !== "platino" && !p.trofeiPresi.includes(t.id));
}
