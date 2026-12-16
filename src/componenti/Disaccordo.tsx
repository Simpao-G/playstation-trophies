import type { Fonte, Versione } from "../data/tipi";

// Riquadro che mostra le versioni diverse delle fonti, ognuna con il suo link.
export function Disaccordo({ versioni, fonti }: { versioni: Versione[]; fonti: Fonte[] }) {
  return (
    <div className="disaccordo" role="note">
      <p className="disaccordo-titolo">⚠ Le fonti non sono d'accordo</p>
      <ul>
        {versioni.map((v, i) => {
          const fonte = fonti.find((f) => f.id === v.fonte);
          return (
            <li key={i}>
              <span>{v.testo}</span>{" "}
              {fonte && (
                <a href={fonte.url} target="_blank" rel="noopener noreferrer">
                  {fonte.nome}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
