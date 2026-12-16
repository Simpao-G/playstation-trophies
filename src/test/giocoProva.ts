import type { Gioco } from "../data/tipi";

export const giocoProva: Gioco = {
  id: "gioco-prova", titolo: "Gioco di Prova", alias: ["GDP"], piattaforma: "PS5",
  aggiornata: "2026-12-16",
  riepilogo: { partiteNecessarie: 1, ore: "10-12", difficolta: "2/10" },
  fonti: [
    { id: "f1", nome: "Fonte Uno", url: "https://esempio.it/1", consultata: "2026-12-16" },
    { id: "f2", nome: "Fonte Due", url: "https://esempio.it/2", consultata: "2026-12-16" },
  ],
  trofei: [
    { id: "plat", nome: "Platinum", descrizione: "Tutti i trofei", tipo: "platino" },
    { id: "t1", nome: "First", descrizione: "Finisci il capitolo 1", tipo: "bronzo" },
    { id: "t2", nome: "Secret Ending", descrizione: "Segreto", tipo: "argento", nascosto: true },
    { id: "t3", nome: "Missable", descrizione: "Raccogli il diario", tipo: "bronzo",
      mancabile: true, recupero: "Selezione capitolo dopo la storia" },
    { id: "t4", nome: "Online Win", descrizione: "Vinci online", tipo: "oro", online: true },
  ],
  fasi: [
    { id: "fase1", titolo: "Fase 1: storia", passi: [
      { id: "p1", testo: "Completa il capitolo 1.", trofei: ["t1"], fonti: ["f1"] },
      { id: "p2", testo: "Nel capitolo 2 raccogli il diario.", avviso: "Mancabile: diario prima del boss.",
        trofei: ["t3"], fonti: ["f1", "f2"],
        disaccordo: [{ testo: "Il diario è a sinistra.", fonte: "f1" }, { testo: "Il diario è a destra.", fonte: "f2" }] },
      { id: "p3", testo: "Finisci la storia.", dettagli: "Circa 8 ore.", trofei: ["t2"], fonti: ["f1"] },
    ]},
    { id: "fase2", titolo: "Fase 2: online", passi: [
      { id: "p4", testo: "Vinci una partita online.", trofei: ["t4"], fonti: ["f2"] },
    ]},
  ],
};
