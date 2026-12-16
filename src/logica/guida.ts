import type { Fase, Gioco, Passo, Trofeo } from "../data/tipi";

export type PassoNumerato = { passo: Passo; fase: Fase; numero: number };

// Tutti i passi in ordine, numerati da 1 su tutte le fasi.
export function passiInOrdine(g: Gioco): PassoNumerato[] {
  let numero = 0;
  return g.fasi.flatMap((fase) => fase.passi.map((passo) => ({ passo, fase, numero: ++numero })));
}

// Ordine consigliato: il primo passo che cita il trofeo; quelli mai citati in fondo.
export function trofeiInOrdine(g: Gioco): Trofeo[] {
  const posizione = new Map<string, number>();
  passiInOrdine(g).forEach(({ passo, numero }) => {
    for (const id of passo.trofei) if (!posizione.has(id)) posizione.set(id, numero);
  });
  const citati = g.trofei
    .filter((t) => posizione.has(t.id))
    .sort((a, b) => posizione.get(a.id)! - posizione.get(b.id)!);
  const nonCitati = g.trofei.filter((t) => !posizione.has(t.id));
  return [...citati, ...nonCitati];
}

export function conteggi(g: Gioco): { mancabili: number; online: number; trofei: number } {
  return {
    mancabili: g.trofei.filter((t) => t.mancabile).length,
    online: g.trofei.filter((t) => t.online).length,
    trofei: g.trofei.length,
  };
}
