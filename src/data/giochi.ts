import type { Gioco } from "./tipi";

// Tutte le guide: un file JSON per gioco in ./games/.
const moduli = import.meta.glob<Gioco>("./games/*.json", { eager: true, import: "default" });

export const elencoGiochi: Gioco[] = Object.values(moduli);
