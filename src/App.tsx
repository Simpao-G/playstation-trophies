import { elencoGiochi } from "./data/giochi";
import { useProgressi } from "./archivio/useProgressi";
import { Home } from "./pagine/Home";
import { PaginaGioco } from "./pagine/PaginaGioco";
import { useRotta } from "./rotte";

export default function App() {
  const rotta = useRotta();
  const { progressi, aggiorna } = useProgressi();
  const gioco = rotta.nome === "gioco" ? elencoGiochi.find((g) => g.id === rotta.id) : undefined;

  if (gioco) {
    return (
      <PaginaGioco
        key={gioco.id}
        gioco={gioco}
        progressi={progressi[gioco.id]}
        onCambia={(p) => aggiorna(gioco.id, p)}
      />
    );
  }
  return <Home giochi={elencoGiochi} progressi={progressi} />;
}
