import type { Gioco } from "../data/tipi";

// Limiti di lunghezza: tengono le guide brevi (spec §7.2).
export const LIMITI = { testo: 140, dettagli: 400, avviso: 140, descrizione: 140 };

// Controlla le regole di una guida. Restituisce un messaggio per ogni errore;
// una lista vuota vuol dire che la guida è valida.
export function validaGuida(g: Gioco): string[] {
  const errori: string[] = [];
  const passi = g.fasi.flatMap((f) => f.passi);
  const idFonti = new Set(g.fonti.map((f) => f.id));
  const idTrofei = new Set(g.trofei.map((t) => t.id));
  const nascosti = g.trofei.filter((t) => t.nascosto);

  const visti = new Set<string>();
  const tuttiGliId = [
    ...g.trofei.map((t) => t.id),
    ...g.fasi.map((f) => f.id),
    ...passi.map((p) => p.id),
    ...g.fonti.map((f) => f.id),
  ];
  for (const id of tuttiGliId) {
    if (visti.has(id)) errori.push(`Id duplicato: "${id}"`);
    visti.add(id);
  }

  const troppoLungo = (testo: string | undefined, limite: number) =>
    testo !== undefined && testo.length > limite;

  for (const t of g.trofei) {
    if (troppoLungo(t.descrizione, LIMITI.descrizione))
      errori.push(`Trofeo "${t.id}": descrizione oltre ${LIMITI.descrizione} caratteri`);
    if (t.mancabile && !t.recupero)
      errori.push(`Trofeo "${t.id}": mancabile senza indicazioni di recupero`);
  }

  const platini = g.trofei.filter((t) => t.tipo === "platino").length;
  if (platini !== 1) errori.push(`Serve esattamente un platino, trovati ${platini}`);

  for (const p of passi) {
    if (troppoLungo(p.testo, LIMITI.testo))
      errori.push(`Passo "${p.id}": testo oltre ${LIMITI.testo} caratteri`);
    if (troppoLungo(p.dettagli, LIMITI.dettagli))
      errori.push(`Passo "${p.id}": dettagli oltre ${LIMITI.dettagli} caratteri`);
    if (troppoLungo(p.avviso, LIMITI.avviso))
      errori.push(`Passo "${p.id}": avviso oltre ${LIMITI.avviso} caratteri`);
    if (p.fonti.length === 0) errori.push(`Passo "${p.id}": nessuna fonte`);
    for (const f of p.fonti)
      if (!idFonti.has(f)) errori.push(`Passo "${p.id}": fonte inesistente "${f}"`);
    for (const t of p.trofei)
      if (!idTrofei.has(t)) errori.push(`Passo "${p.id}": trofeo inesistente "${t}"`);
    // Un trofeo nascosto si vede solo toccandolo: il suo nome non va scritto nei passi.
    const testiDelPasso = [p.testo, p.dettagli, p.avviso, ...(p.disaccordo ?? []).map((v) => v.testo)]
      .filter((x): x is string => x !== undefined)
      .join("\n")
      .toLowerCase();
    for (const t of nascosti)
      if (testiDelPasso.includes(t.nome.toLowerCase()))
        errori.push(`Passo "${p.id}": svela il nome del trofeo nascosto "${t.id}"`);
    if (p.disaccordo) {
      if (p.disaccordo.length < 2)
        errori.push(`Passo "${p.id}": un disaccordo richiede almeno due versioni`);
      for (const v of p.disaccordo)
        if (!idFonti.has(v.fonte))
          errori.push(`Passo "${p.id}": disaccordo con fonte inesistente "${v.fonte}"`);
    }
  }

  return errori;
}
