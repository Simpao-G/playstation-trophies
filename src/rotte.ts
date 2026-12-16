import { useEffect, useState } from "react";

export type Rotta = { nome: "home" } | { nome: "gioco"; id: string };

// "#/gioco/<id>" → pagina del gioco; tutto il resto → home.
export function leggiRotta(hash: string): Rotta {
  const trovato = /^#\/gioco\/(.+)$/.exec(hash);
  if (!trovato) return { nome: "home" };
  try {
    return { nome: "gioco", id: decodeURIComponent(trovato[1]) };
  } catch {
    return { nome: "home" };
  }
}

export function useRotta(): Rotta {
  const [rotta, setRotta] = useState(() => leggiRotta(window.location.hash));
  useEffect(() => {
    const aggiorna = () => {
      setRotta(leggiRotta(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", aggiorna);
    return () => window.removeEventListener("hashchange", aggiorna);
  }, []);
  return rotta;
}
