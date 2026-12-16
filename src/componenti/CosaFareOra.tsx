import { useState } from "react";
import type { Gioco } from "../data/tipi";
import type { ProgressiGioco } from "../logica/progressi";
import { passoAttuale, trofeiMancanti } from "../logica/progressi";
import { passiInOrdine } from "../logica/guida";
import { Disaccordo } from "./Disaccordo";
import { Metallo, NomeTrofeo } from "./NomeTrofeo";

type Props = {
  gioco: Gioco;
  progressi: ProgressiGioco;
  onFatto(passoId: string): void;
  onAnnulla?: () => void;
};

// La "lastra di platino": solo il passo da fare adesso.
export function CosaFareOra({ gioco, progressi, onFatto, onAnnulla }: Props) {
  const attuale = passoAttuale(gioco, progressi);
  const totale = passiInOrdine(gioco).length;

  return (
    <section className="ora" aria-labelledby="ora-titolo">
      <h2 id="ora-titolo" className="ora-titolo">Cosa fare ora</h2>
      {attuale ? (
        <Passo
          key={attuale.passo.id}
          gioco={gioco}
          numeroFase={gioco.fasi.indexOf(attuale.fase) + 1}
          numero={attuale.numero}
          totale={totale}
          passoId={attuale.passo.id}
        />
      ) : (
        <Finiti gioco={gioco} progressi={progressi} />
      )}
      <div className="ora-azioni">
        {onAnnulla && (
          <button type="button" className="annulla" onClick={onAnnulla}>↩ Annulla</button>
        )}
        {attuale && (
          <button type="button" className="fatto" onClick={() => onFatto(attuale.passo.id)}>
            ✓ Fatto
          </button>
        )}
      </div>
    </section>
  );
}

function Passo(props: { gioco: Gioco; numeroFase: number; numero: number; totale: number; passoId: string }) {
  const { gioco, numeroFase, numero, totale, passoId } = props;
  const [aperto, setAperto] = useState(false);
  const passo = passiInOrdine(gioco).find((x) => x.passo.id === passoId)!.passo;
  const trofei = gioco.trofei.filter((t) => passo.trofei.includes(t.id));

  return (
    <div className="ora-passo">
      <p className="ora-dove">{`Fase ${numeroFase} · Passo ${numero} di ${totale}`}</p>
      <p className="ora-testo">{passo.testo}</p>
      {passo.avviso && <p className="ora-avviso">{passo.avviso}</p>}
      {trofei.length > 0 && (
        <ul className="ora-trofei">
          {trofei.map((t) => (
            <li key={t.id}>
              <Metallo tipo={t.tipo} />
              <NomeTrofeo trofeo={t} />
            </li>
          ))}
        </ul>
      )}
      {passo.disaccordo && <Disaccordo versioni={passo.disaccordo} fonti={gioco.fonti} />}
      {passo.dettagli && (
        <div className="ora-info">
          <button
            type="button"
            className="piu-info"
            aria-expanded={aperto}
            onClick={() => setAperto(!aperto)}
          >
            più info {aperto ? "▴" : "▾"}
          </button>
          {aperto && <p className="ora-dettagli">{passo.dettagli}</p>}
        </div>
      )}
    </div>
  );
}

function Finiti({ gioco, progressi }: { gioco: Gioco; progressi: ProgressiGioco }) {
  const mancanti = trofeiMancanti(gioco, progressi);
  return (
    <div className="ora-passo">
      <p className="ora-testo">Passi finiti</p>
      {mancanti.length === 0 ? (
        <p>Hai tutti i trofei della guida.</p>
      ) : (
        <>
          <p>Ti mancano ancora questi trofei:</p>
          <ul className="ora-trofei">
            {mancanti.map((t) => (
              <li key={t.id}>
                <Metallo tipo={t.tipo} />
                <NomeTrofeo trofeo={t} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
