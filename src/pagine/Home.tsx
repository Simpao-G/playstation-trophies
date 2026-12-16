import { useState } from "react";
import type { Gioco } from "../data/tipi";
import type { Progressi } from "../logica/progressi";
import { percentuale } from "../logica/progressi";
import { cercaGiochi, normalizza } from "../logica/ricerca";

type Props = { giochi: Gioco[]; progressi: Progressi };

export function Home({ giochi, progressi }: Props) {
  const [query, setQuery] = useState("");
  const cercando = normalizza(query) !== "";
  const risultati = cercaGiochi(giochi, query);
  const inCorso = cercaGiochi(giochi, "").filter((g) => progressi[g.id]);

  return (
    <main className="home">
      <h1 className="marchio">Platino</h1>
      <input
        className="ricerca"
        type="search"
        placeholder="Cerca un gioco…"
        aria-label="Cerca un gioco"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
      />

      {!cercando && inCorso.length > 0 && (
        <section className="gruppo">
          <h2>In corso</h2>
          <ul className="giochi">
            {inCorso.map((g) => (
              <RigaGioco key={g.id} gioco={g} perc={percentuale(g, progressi[g.id])} />
            ))}
          </ul>
        </section>
      )}

      <section className="gruppo">
        <h2>{cercando ? "Risultati" : "Tutti i giochi"}</h2>
        {risultati.length > 0 ? (
          <ul className="giochi">
            {risultati.map((g) => (
              <RigaGioco
                key={g.id}
                gioco={g}
                perc={cercando && progressi[g.id] ? percentuale(g, progressi[g.id]) : undefined}
              />
            ))}
          </ul>
        ) : (
          <div className="vuoto">
            <p className="vuoto-titolo">Guida non ancora disponibile</p>
            <p>Per ora ci sono solo le guide dei giochi di prova.</p>
          </div>
        )}
      </section>
    </main>
  );
}

function RigaGioco({ gioco, perc }: { gioco: Gioco; perc?: number }) {
  return (
    <li>
      <a className="riga-gioco" href={`#/gioco/${encodeURIComponent(gioco.id)}`}>
        <span className="riga-titolo">{gioco.titolo}</span>
        <span className="riga-meta">
          <span className="piattaforma">{gioco.piattaforma}</span>
          {perc !== undefined && <span className="perc">{perc}%</span>}
        </span>
        {perc !== undefined && (
          <span className="barra" aria-hidden="true">
            <span style={{ width: `${perc}%` }} />
          </span>
        )}
      </a>
    </li>
  );
}
