import { useState } from "react";
import type { Gioco } from "../data/tipi";
import type { ProgressiGioco } from "../logica/progressi";
import {
  nuoviProgressi, percentuale, prossimoMancabile, segnaPasso, segnaTrofeo,
} from "../logica/progressi";
import { CosaFareOra } from "../componenti/CosaFareOra";
import { ElencoFonti } from "../componenti/ElencoFonti";
import { ElencoPassi } from "../componenti/ElencoPassi";
import { ElencoTrofei } from "../componenti/ElencoTrofei";
import { Riepilogo } from "../componenti/Riepilogo";

type Props = {
  gioco: Gioco;
  progressi: ProgressiGioco | undefined;
  onCambia(p: ProgressiGioco): void;
};

const SCHEDE = ["Passi", "Trofei", "Fonti"] as const;
type Scheda = (typeof SCHEDE)[number];

export function PaginaGioco({ gioco, progressi, onCambia }: Props) {
  return (
    <main className="pagina-gioco">
      <Testata gioco={gioco} perc={progressi ? percentuale(gioco, progressi) : undefined} />
      {progressi ? (
        <InCorso gioco={gioco} progressi={progressi} onCambia={onCambia} />
      ) : (
        <PrimaVolta gioco={gioco} onInizia={() => onCambia(nuoviProgressi("zero"))} />
      )}
    </main>
  );
}

function Testata({ gioco, perc }: { gioco: Gioco; perc?: number }) {
  return (
    <header className="testata">
      <a className="indietro" href="#/" aria-label="Torna ai giochi">←</a>
      <h1>{gioco.titolo}</h1>
      {perc !== undefined && (
        <div className="testata-perc">
          <span className="num">{`${perc}%`}</span>
          <span className="barra" aria-hidden="true">
            <span style={{ width: `${perc}%` }} />
          </span>
        </div>
      )}
    </header>
  );
}

function PrimaVolta({ gioco, onInizia }: { gioco: Gioco; onInizia(): void }) {
  return (
    <div className="prima-volta">
      <Riepilogo gioco={gioco} />
      <div className="scelta">
        <button type="button" className="fatto" onClick={onInizia}>Inizio da zero</button>
        <button type="button" className="secondario" disabled>L'ho già iniziato</button>
        <p className="tenue">
          «L'ho già iniziato» arriva presto. Per ora scegli «Inizio da zero» e spunta i passi già
          fatti nella scheda Passi.
        </p>
      </div>
    </div>
  );
}

function InCorso({ gioco, progressi, onCambia }: Props & { progressi: ProgressiGioco }) {
  const [scheda, setScheda] = useState<Scheda>("Passi");
  const [ultimo, setUltimo] = useState<string | null>(null);
  const prossimo = prossimoMancabile(gioco, progressi);
  const puoAnnullare = ultimo !== null && progressi.passiFatti.includes(ultimo);

  const fatto = (passoId: string) => {
    onCambia(segnaPasso(gioco, progressi, passoId));
    setUltimo(passoId);
  };
  const annulla = () => {
    if (ultimo) onCambia(segnaPasso(gioco, progressi, ultimo));
    setUltimo(null);
  };
  const segnaDaElenco = (passoId: string) => {
    onCambia(segnaPasso(gioco, progressi, passoId));
    setUltimo(null);
  };

  return (
    <div className="in-corso">
      <div className="colonna-ora">
        <CosaFareOra
          gioco={gioco}
          progressi={progressi}
          onFatto={fatto}
          onAnnulla={puoAnnullare ? annulla : undefined}
        />
        {prossimo && <p className="prossimo">{`Prossimo mancabile: passo ${prossimo.numero}`}</p>}
      </div>

      <div className="colonna-schede">
        <div role="tablist" className="schede" aria-label="Sezioni della guida">
          {SCHEDE.map((s) => (
            <button
              key={s}
              type="button"
              role="tab"
              id={`scheda-${s}`}
              aria-selected={scheda === s}
              aria-controls="pannello"
              onClick={() => setScheda(s)}
            >
              {s}
            </button>
          ))}
        </div>
        <div role="tabpanel" id="pannello" aria-labelledby={`scheda-${scheda}`} className="pannello">
          {scheda === "Passi" && (
            <ElencoPassi gioco={gioco} progressi={progressi} onSegna={segnaDaElenco} />
          )}
          {scheda === "Trofei" && (
            <ElencoTrofei
              gioco={gioco}
              progressi={progressi}
              onSegna={(id) => onCambia(segnaTrofeo(progressi, id))}
            />
          )}
          {scheda === "Fonti" && <ElencoFonti gioco={gioco} />}
        </div>
      </div>
    </div>
  );
}
