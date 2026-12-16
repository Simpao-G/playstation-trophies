import type { Gioco } from "../data/tipi";
import { passiInOrdine } from "../logica/guida";
import { formattaData } from "../logica/date";
import { Disaccordo } from "./Disaccordo";
import { Riepilogo } from "./Riepilogo";

// Da dove arriva la guida: fonti, date e punti in cui le fonti non sono d'accordo.
export function ElencoFonti({ gioco }: { gioco: Gioco }) {
  const conDisaccordo = passiInOrdine(gioco).filter((x) => x.passo.disaccordo);
  return (
    <div className="elenco-fonti">
      <Riepilogo gioco={gioco} />
      <section>
        <h3>Fonti</h3>
        <p className="tenue">Testi riassunti con parole nostre. Per i dettagli apri la fonte.</p>
        <ul aria-label="Fonti" className="fonti">
          {gioco.fonti.map((f) => (
            <li key={f.id}>
              <a href={f.url} target="_blank" rel="noopener noreferrer">{f.nome}</a>
              <span className="tenue">{`consultata il ${formattaData(f.consultata)}`}</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3>Dove le fonti non sono d'accordo</h3>
        {conDisaccordo.length === 0 ? (
          <p className="tenue">Nessun disaccordo tra le fonti.</p>
        ) : (
          <ul className="disaccordi">
            {conDisaccordo.map(({ passo, numero }) => (
              <li key={passo.id}>
                <p>{`Passo ${numero}: ${passo.testo}`}</p>
                <Disaccordo versioni={passo.disaccordo!} fonti={gioco.fonti} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
