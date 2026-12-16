import type { Gioco } from "../data/tipi";
import type { ProgressiGioco } from "../logica/progressi";
import { passiInOrdine } from "../logica/guida";
import { passoAttuale } from "../logica/progressi";

type Props = { gioco: Gioco; progressi: ProgressiGioco; onSegna(passoId: string): void };

// Tutti i passi divisi per fase; il passo attuale è evidenziato.
export function ElencoPassi({ gioco, progressi, onSegna }: Props) {
  const numerati = passiInOrdine(gioco);
  const attuale = passoAttuale(gioco, progressi)?.passo.id;
  return (
    <div className="elenco-passi">
      {gioco.fasi.map((fase) => (
        <section key={fase.id} className="fase">
          <h3>{fase.titolo}</h3>
          <ol>
            {numerati
              .filter((x) => x.fase === fase)
              .map(({ passo, numero }) => {
                const fatto = progressi.passiFatti.includes(passo.id);
                return (
                  <li
                    key={passo.id}
                    className={`riga-passo${fatto ? " completato" : ""}${passo.id === attuale ? " attuale" : ""}`}
                    aria-current={passo.id === attuale ? "step" : undefined}
                  >
                    <label>
                      <input type="checkbox" checked={fatto} onChange={() => onSegna(passo.id)} />
                      <span className="riga-passo-num num">{numero}</span>
                      <span className="riga-passo-testo">
                        {passo.testo}
                        {passo.avviso && <span className="segno-avviso" aria-label="Mancabile"> ⚠</span>}
                      </span>
                    </label>
                  </li>
                );
              })}
          </ol>
        </section>
      ))}
    </div>
  );
}
