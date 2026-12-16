import { useState } from "react";
import type { Gioco } from "../data/tipi";
import type { ProgressiGioco } from "../logica/progressi";
import { trofeiInOrdine } from "../logica/guida";
import { Metallo, NomeTrofeo } from "./NomeTrofeo";

type Props = { gioco: Gioco; progressi: ProgressiGioco; onSegna(trofeoId: string): void };

// Trofei in ordine consigliato, con spunta e filtro "solo mancanti".
export function ElencoTrofei({ gioco, progressi, onSegna }: Props) {
  const [soloMancanti, setSoloMancanti] = useState(false);
  const trofei = trofeiInOrdine(gioco).filter(
    (t) => !soloMancanti || !progressi.trofeiPresi.includes(t.id),
  );
  return (
    <div className="elenco-trofei">
      <label className="filtro">
        <input type="checkbox" checked={soloMancanti} onChange={() => setSoloMancanti(!soloMancanti)} />
        solo mancanti
      </label>
      <ul aria-label="Trofei">
        {trofei.map((t) => {
          const preso = progressi.trofeiPresi.includes(t.id);
          return (
            <li key={t.id} className={`riga-trofeo${preso ? " preso" : ""}`}>
              {/* Area da toccare di 44px attorno alla casella; il nome dei nascosti resta coperto. */}
              <label className="spunta-trofeo">
                <input
                  type="checkbox"
                  aria-label={`Preso: ${t.nascosto ? "trofeo nascosto" : t.nome}`}
                  checked={preso}
                  onChange={() => onSegna(t.id)}
                />
              </label>
              <Metallo tipo={t.tipo} />
              <span className="riga-trofeo-testo">
                <NomeTrofeo trofeo={t} />
                {(t.mancabile || t.online || t.nascosto) && (
                  <span className="etichette">
                    {t.mancabile && <span className="etichetta mancabile">Mancabile</span>}
                    {t.online && <span className="etichetta">Online</span>}
                    {t.nascosto && <span className="etichetta">Nascosto</span>}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      {trofei.length === 0 && <p className="tenue">Nessun trofeo mancante.</p>}
    </div>
  );
}
