// Tipi di una guida (vedi spec §7.2).

export type TipoTrofeo = "platino" | "oro" | "argento" | "bronzo";

export type Fonte = {
  id: string;
  nome: string;
  url: string;
  consultata: string;
};

export type Trofeo = {
  id: string;
  nome: string;
  descrizione: string;
  tipo: TipoTrofeo;
  nascosto?: boolean;
  mancabile?: boolean;
  online?: boolean;
  recupero?: string;
};

export type Versione = { testo: string; fonte: string };

export type Passo = {
  id: string;
  testo: string;
  dettagli?: string;
  avviso?: string;
  trofei: string[];
  fonti: string[];
  disaccordo?: Versione[];
};

export type Fase = {
  id: string;
  titolo: string;
  passi: Passo[];
};

export type Gioco = {
  id: string;
  titolo: string;
  alias?: string[];
  piattaforma: "PS5" | "PS4";
  aggiornata: string;
  riepilogo: {
    partiteNecessarie: number;
    ore: string;
    difficolta: string;
    note?: string;
  };
  fonti: Fonte[];
  trofei: Trofeo[];
  fasi: Fase[];
};
