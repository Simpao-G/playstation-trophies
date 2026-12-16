import { useState } from "react";
import type { Trofeo } from "../data/tipi";

const ETICHETTA_TIPO: Record<Trofeo["tipo"], string> = {
  platino: "Platino", oro: "Oro", argento: "Argento", bronzo: "Bronzo",
};

// Segno colorato del tipo di trofeo (platino, oro, argento, bronzo).
export function Metallo({ tipo }: { tipo: Trofeo["tipo"] }) {
  return <span className={`metallo metallo-${tipo}`} role="img" aria-label={ETICHETTA_TIPO[tipo]} />;
}

// Nome e descrizione del trofeo. I trofei nascosti restano coperti finché non li tocchi.
export function NomeTrofeo({ trofeo }: { trofeo: Trofeo }) {
  const [rivelato, setRivelato] = useState(false);
  if (trofeo.nascosto && !rivelato) {
    return (
      <button type="button" className="nome-trofeo coperto" onClick={() => setRivelato(true)}>
        <span className="nome">Trofeo nascosto</span>
        <span className="descrizione">tocca per vedere</span>
      </button>
    );
  }
  return (
    <span className="nome-trofeo">
      <span className="nome">{trofeo.nome}</span>
      <span className="descrizione">{trofeo.descrizione}</span>
    </span>
  );
}
