import { useCallback, useState } from "react";
import type { Progressi, ProgressiGioco } from "../logica/progressi";
import { caricaProgressi, salvaProgressi } from "./locale";

export function useProgressi(): {
  progressi: Progressi;
  aggiorna(giocoId: string, p: ProgressiGioco): void;
} {
  const [progressi, setProgressi] = useState<Progressi>(caricaProgressi);
  const aggiorna = useCallback((giocoId: string, p: ProgressiGioco) => {
    setProgressi((prima) => {
      const dopo = { ...prima, [giocoId]: p };
      salvaProgressi(dopo);
      return dopo;
    });
  }, []);
  return { progressi, aggiorna };
}
