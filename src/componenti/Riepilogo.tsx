import type { Gioco } from "../data/tipi";
import { conteggi } from "../logica/guida";
import { formattaData } from "../logica/date";

export function testoPartite(n: number): string {
  return n === 1 ? "Platino in 1 partita: SÌ" : `Platino in 1 partita: NO (servono ${n} partite)`;
}

// I numeri chiave della guida: partite, ore, difficoltà, mancabili, online.
export function Riepilogo({ gioco }: { gioco: Gioco }) {
  const { mancabili, online } = conteggi(gioco);
  const r = gioco.riepilogo;
  return (
    <div className="riepilogo">
      <p className="riepilogo-partite">{testoPartite(r.partiteNecessarie)}</p>
      <p>{`Ore: ~${r.ore} · Difficoltà: ${r.difficolta}`}</p>
      <p>{`Mancabili: ${mancabili} · Online: ${online}`}</p>
      {r.note && <p className="riepilogo-nota">{r.note}</p>}
      <p className="tenue">{`Guida aggiornata il ${formattaData(gioco.aggiornata)}`}</p>
    </div>
  );
}
