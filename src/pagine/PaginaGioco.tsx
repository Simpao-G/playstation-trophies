import type { Gioco } from "../data/tipi";
import type { ProgressiGioco } from "../logica/progressi";

type Props = {
  gioco: Gioco;
  progressi: ProgressiGioco | undefined;
  onCambia(p: ProgressiGioco): void;
};

// Segnaposto: completata nel Task 5.
export function PaginaGioco({ gioco }: Props) {
  return (
    <main>
      <a href="#/">← Indietro</a>
      <h1>{gioco.titolo}</h1>
    </main>
  );
}
