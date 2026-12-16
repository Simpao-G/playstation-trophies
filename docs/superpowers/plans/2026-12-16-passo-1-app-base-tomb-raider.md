# Passo 1 — App base con Tomb Raider: piano di implementazione

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** una PWA installabile su iPhone e iPad. Mostra la lista dei giochi con ricerca e la
pagina del gioco con riepilogo, "Cosa fare ora", passi, trofei in ordine consigliato e fonti.
La checklist si salva sul dispositivo. Contiene la guida di Tomb Raider: Definitive Edition ed
è pubblicata su GitHub Pages.

**Architecture:** app statica React + Vite. Le guide sono file JSON in `src/data/games/`, caricati
al momento della build. La logica è fatta di funzioni pure in `src/logica/`, testate con Vitest.
I componenti ricevono i dati come props. I progressi stanno in `localStorage` dietro un piccolo
modulo `src/archivio/`, che al passo 3 verrà affiancato da Supabase. La navigazione usa l'hash
(`#/gioco/<id>`) con un router fatto in casa, perché le rotte sono solo due.

**Tech Stack:** React 19, TypeScript, Vite, vite-plugin-pwa, Vitest + jsdom + Testing Library,
GitHub Actions + GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-16-app-platino-design.md`

## Global Constraints

- Testi dell'app e delle guide in italiano. Nomi dei trofei in inglese, come nelle fonti.
- Passo: `testo` di massimo **140** caratteri. `dettagli` di massimo **400** caratteri.
- Percentuale = trofei presi ÷ trofei totali, **platino escluso**.
- Segnare un passo spunta anche i suoi trofei. Un secondo tocco sullo stesso passo lo toglie,
  insieme ai suoi trofei.
- Navigazione con hash: `#/` e `#/gioco/<id>`.
- Tema scuro. Elementi toccabili alti almeno **44px**. Si rispettano le safe-area di iOS
  (`env(safe-area-inset-*)`).
- Trofei nascosti coperti finché non li tocchi, ovunque appaiano.
- Nessun segreto nel progetto, che è pubblico.
- Testi fissi dell'interfaccia: "Cosa fare ora", "Inizio da zero", "L'ho già iniziato",
  "più info", "✓ Fatto", "Prossimo mancabile: passo N", "Passi finiti",
  "Guida non ancora disponibile", "Platino in 1 partita: SÌ" / "NO (servono N partite)",
  schede "Passi" "Trofei" "Fonti", filtro "solo mancanti", "Trofeo nascosto".
- Guide: niente frasi copiate dalle fonti e niente spoiler. Ogni passo ha almeno una fonte.
  Prima di leggere un sito si controllano robots.txt e i termini d'uso.
- Base URL della build: `/playstation-trophies/`.

**Scelte del piano (non nella spec):**
- La modalità "L'ho già iniziato" arriva al passo 2. Al passo 1 il pulsante è visibile ma
  disattivato, con la nota "In arrivo: intanto puoi spuntare a mano i passi già fatti".
- Il riquadro "fonti in disaccordo" è già incluso al passo 1: costa poco e rispetta una regola
  del proprietario.
- Campo opzionale `alias?: string[]` nel tipo `Gioco`, per la ricerca (per esempio "GTA VI").
- Pulsante "↩ Annulla" dopo "✓ Fatto", per i doppi tocchi accidentali.

## Review Focus

1. **Doppio tocco accidentale su "✓ Fatto"**: segna due passi. "↩ Annulla" deve riportare al
   passo precedente. Test nel Task 5.
2. **Guida aggiornata dopo aver salvato i progressi**: i progressi contengono id che non esistono
   più. Percentuale e passo attuale devono ignorarli: niente valori sopra il 100% e niente
   crash. Test nel Task 2.
3. **`localStorage` corrotto o non disponibile** (JSON rotto, quota piena, Safari privato): l'app
   parte con i progressi vuoti e non si blocca. Test nel Task 3.
4. **Nomi dei trofei nascosti che appaiono nella scheda "Cosa fare ora"**: anche lì vanno coperti.
   Test nel Task 5.
5. **Tutti i passi fatti**: la scheda mostra "Passi finiti" e i trofei mancanti, senza crash.
   Test nei Task 2 e 5.

---

## Struttura dei file

```
package.json, tsconfig.json, vite.config.ts, index.html
.github/workflows/pages.yml           pubblicazione su GitHub Pages
public/icon.svg (+ icone PNG generate)
src/main.tsx                          monta <App/>
src/App.tsx                           rotta → pagina; stato dei progressi
src/styles.css                        tema scuro, mobile-first
src/rotte.ts                          leggiRotta, useRotta
src/data/tipi.ts                      tipi della guida (dalla spec §7.2)
src/data/giochi.ts                    elencoGiochi da games/*.json
src/data/games/tomb-raider-definitive-edition.json
src/logica/validaGuida.ts             regole delle guide
src/logica/guida.ts                   ordine passi/trofei, conteggi
src/logica/progressi.ts               tipi dei progressi, segna, percentuale, passo attuale
src/logica/ricerca.ts                 normalizza, cercaGiochi
src/archivio/locale.ts                carica/salva in localStorage
src/archivio/useProgressi.ts          hook React
src/pagine/Home.tsx
src/pagine/PaginaGioco.tsx
src/componenti/Riepilogo.tsx, CosaFareOra.tsx, ElencoPassi.tsx,
               ElencoTrofei.tsx, ElencoFonti.tsx, Disaccordo.tsx, NomeTrofeo.tsx
src/test/setup.ts, src/test/giocoProva.ts
I test stanno accanto al file che verificano: *.test.ts / *.test.tsx
```

---

### Task 1: Progetto base, tipi e regole delle guide

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`,
  `src/App.tsx` (per ora mostra solo "Platino"), `src/test/setup.ts`, `.gitignore`
- Create: `src/data/tipi.ts`, `src/logica/validaGuida.ts`, `src/test/giocoProva.ts`
- Test: `src/logica/validaGuida.test.ts`

**Interfaces:**
- Produces:
  - `src/data/tipi.ts`: `TipoTrofeo`, `Fonte`, `Trofeo`, `Versione = { testo: string; fonte: string }`,
    `Passo`, `Fase`, `Gioco`. I campi sono esattamente quelli della spec §7.2 (`disaccordo?: Versione[]`),
    più `alias?: string[]` su `Gioco`.
  - `src/logica/validaGuida.ts`: `export const LIMITI = { testo: 140, dettagli: 400, avviso: 140, descrizione: 140 }`
    e `export function validaGuida(g: Gioco): string[]`. Restituisce un messaggio in italiano
    per ogni errore, che contiene l'id dell'elemento sbagliato. Lista vuota = guida valida.
  - `src/test/giocoProva.ts`: `export const giocoProva: Gioco`, la guida finta usata da tutti i test.

- [ ] **Step 1: Prepara il progetto**

Dipendenze: `react`, `react-dom`. Dev: `vite`, `@vitejs/plugin-react`, `typescript`,
`@types/react`, `@types/react-dom`, `vitest`, `jsdom`, `@testing-library/react`,
`@testing-library/user-event`, `@testing-library/jest-dom`.

Script: `dev`, `build` (`tsc --noEmit && vite build`), `test` (`vitest run`), `preview`.

In `vite.config.ts`: `base: "/playstation-trophies/"` e
`test: { environment: "jsdom", setupFiles: "./src/test/setup.ts" }`. Il file `setup.ts` importa
`@testing-library/jest-dom/vitest` e svuota `localStorage` dopo ogni test.

In `tsconfig.json`: `strict: true` e `resolveJsonModule: true`.

`.gitignore`: `node_modules`, `dist`.

- [ ] **Step 2: Scrivi `src/data/tipi.ts` e la guida finta**

Copia esattamente questa guida in `src/test/giocoProva.ts`. La usano i test di tutti i task.

```ts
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
```

- [ ] **Step 3: Scrivi i test che falliscono, in `validaGuida.test.ts`**

Ogni caso parte da una copia profonda di `giocoProva` (`structuredClone`) con una sola modifica.

```ts
test("la guida di prova è valida", () => expect(validaGuida(giocoProva)).toEqual([]));
test("testo oltre 140 caratteri", () => { /* p1.testo = "a".repeat(141) */ expect(errori.some(e => e.includes("p1"))).toBe(true); });
test("140 caratteri esatti va bene", () => { /* p1.testo = "a".repeat(140) */ expect(errori).toEqual([]); });
test("dettagli oltre 400 caratteri", ...);         // p3.dettagli = "a".repeat(401) → errore con "p3"
test("passo senza fonti", ...);                     // p1.fonti = [] → errore con "p1"
test("fonte inesistente", ...);                     // p1.fonti = ["fx"] → errore con "fx"
test("trofeo inesistente in un passo", ...);        // p1.trofei = ["tx"] → errore con "tx"
test("id duplicato", ...);                          // p2.id = "p1" → errore con "p1"
test("mancabile senza recupero", ...);              // delete t3.recupero → errore con "t3"
test("serve esattamente un platino", ...);          // t1.tipo = "platino" → almeno un errore
test("disaccordo con una sola versione", ...);      // p2.disaccordo = [una versione] → errore con "p2"
test("disaccordo con fonte inesistente", ...);      // p2.disaccordo[0].fonte = "fx" → errore con "fx"
```

- [ ] **Step 4: Esegui i test e verifica che falliscano**

Run: `npm test -- validaGuida`
Expected: FAIL, perché `validaGuida` non esiste.

- [ ] **Step 5: Implementa `validaGuida(g: Gioco): string[]`**

Gli id devono essere unici tra trofei, fasi, passi e fonti. I limiti di `LIMITI` valgono per
`testo`, `dettagli`, `avviso` e `trofei[].descrizione`.

- [ ] **Step 6: Esegui i test e verifica che passino, poi controlla la build**

Run: `npm test && npm run build`
Expected: tutti i test PASS e la build termina senza errori.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "Progetto base, tipi della guida e regole di validazione"
```

---

### Task 2: Logica della guida e dei progressi

**Files:**
- Create: `src/logica/guida.ts`, `src/logica/progressi.ts`
- Test: `src/logica/guida.test.ts`, `src/logica/progressi.test.ts`

**Interfaces:**
- Consumes: i tipi di `src/data/tipi.ts` e `giocoProva` (Task 1).
- Produces:
  - `guida.ts`:
    - `type PassoNumerato = { passo: Passo; fase: Fase; numero: number }` (numero da 1, contato su tutte le fasi)
    - `passiInOrdine(g: Gioco): PassoNumerato[]`
    - `trofeiInOrdine(g: Gioco): Trofeo[]`
    - `conteggi(g: Gioco): { mancabili: number; online: number; trofei: number }`
  - `progressi.ts`:
    - `type Modalita = "zero" | "iniziato"`
    - `type ProgressiGioco = { modalita: Modalita; passiFatti: string[]; trofeiPresi: string[]; modificato: string }`
    - `type Progressi = Record<string, ProgressiGioco>`
    - `nuoviProgressi(modalita: Modalita, ora?: Date): ProgressiGioco`
    - `segnaPasso(g: Gioco, p: ProgressiGioco, passoId: string, ora?: Date): ProgressiGioco`
    - `segnaTrofeo(p: ProgressiGioco, trofeoId: string, ora?: Date): ProgressiGioco`
    - `percentuale(g: Gioco, p: ProgressiGioco): number` (intero 0-100, arrotondato per difetto)
    - `passoAttuale(g: Gioco, p: ProgressiGioco): PassoNumerato | null`
    - `prossimoMancabile(g: Gioco, p: ProgressiGioco): PassoNumerato | null`
    - `trofeiMancanti(g: Gioco, p: ProgressiGioco): Trofeo[]` (platino escluso, in ordine consigliato)
    - Ogni funzione restituisce un oggetto nuovo, mai modificato sul posto, con `modificato = (ora ?? new Date()).toISOString()`.

- [ ] **Step 1: Scrivi i test che falliscono**

```ts
// guida.test.ts
expect(trofeiInOrdine(giocoProva).map(t => t.id)).toEqual(["t1", "t3", "t2", "t4", "plat"]);
expect(conteggi(giocoProva)).toEqual({ mancabili: 1, online: 1, trofei: 5 });
const passi = passiInOrdine(giocoProva);
expect(passi.map(x => x.numero)).toEqual([1, 2, 3, 4]);
expect(passi[3].fase.id).toBe("fase2");

// progressi.test.ts
const ora = new Date("2026-12-16T10:00:00Z");
const zero = nuoviProgressi("zero", ora);
expect(zero).toEqual({ modalita: "zero", passiFatti: [], trofeiPresi: [], modificato: "2026-12-16T10:00:00.000Z" });
expect(percentuale(giocoProva, zero)).toBe(0);
const dopoP1 = segnaPasso(giocoProva, zero, "p1", ora);
expect(dopoP1.trofeiPresi).toEqual(["t1"]);
expect(percentuale(giocoProva, dopoP1)).toBe(25);
expect(zero.passiFatti).toEqual([]);                                    // non modificato sul posto
const annullato = segnaPasso(giocoProva, dopoP1, "p1", ora);
expect(annullato.passiFatti).toEqual([]); expect(annullato.trofeiPresi).toEqual([]);
expect(segnaTrofeo(segnaTrofeo(zero, "t4"), "t4").trofeiPresi).toEqual([]);
expect(passoAttuale(giocoProva, zero)?.passo.id).toBe("p1");
expect(passoAttuale(giocoProva, dopoP1)?.passo.id).toBe("p2");
expect(prossimoMancabile(giocoProva, zero)?.numero).toBe(2);           // escluso il passo attuale
expect(prossimoMancabile(giocoProva, dopoP1)).toBeNull();
expect(trofeiMancanti(giocoProva, dopoP1).map(t => t.id)).toEqual(["t3", "t2", "t4"]);
// Review Focus 2: id che non esistono più
const vecchi = { ...dopoP1, passiFatti: ["p1", "pX"], trofeiPresi: ["t1", "tX", "tY", "tZ"] };
expect(percentuale(giocoProva, vecchi)).toBe(25);
expect(passoAttuale(giocoProva, vecchi)?.passo.id).toBe("p2");
// Review Focus 5: tutti i passi fatti
const tutti = ["p1", "p2", "p3", "p4"].reduce((p, id) => segnaPasso(giocoProva, p, id, ora), zero);
expect(passoAttuale(giocoProva, tutti)).toBeNull();
expect(percentuale(giocoProva, tutti)).toBe(100);
expect(trofeiMancanti(giocoProva, tutti)).toEqual([]);
```

- [ ] **Step 2: Esegui i test e verifica che falliscano**

Run: `npm test -- logica`
Expected: FAIL, perché i moduli non esistono.

- [ ] **Step 3: Implementa `guida.ts` e `progressi.ts` con le firme indicate sopra**

`trofeiInOrdine` usa il primo passo che cita ogni trofeo. I trofei non citati vanno in fondo,
nell'ordine del file. Il prossimo mancabile è il primo passo non fatto, **dopo** quello attuale,
che ha un `avviso`.

- [ ] **Step 4: Esegui i test e verifica che passino**

Run: `npm test`
Expected: tutti i test PASS.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "Logica di passi, trofei e progressi"
```

---

### Task 3: Ricerca, rotte e salvataggio sul dispositivo

**Files:**
- Create: `src/logica/ricerca.ts`, `src/rotte.ts`, `src/archivio/locale.ts`, `src/archivio/useProgressi.ts`
- Test: `src/logica/ricerca.test.ts`, `src/rotte.test.ts`, `src/archivio/locale.test.ts`

**Interfaces:**
- Consumes: `Gioco` (Task 1), `Progressi`, `ProgressiGioco` (Task 2).
- Produces:
  - `normalizza(s: string): string`: minuscole, accenti tolti con NFD, spazi ripuliti.
  - `cercaGiochi(giochi: Gioco[], query: string): Gioco[]`: cerca nel titolo e negli `alias`.
    Con query vuota restituisce tutti i giochi. Risultati in ordine di titolo.
  - `type Rotta = { nome: "home" } | { nome: "gioco"; id: string }`
  - `leggiRotta(hash: string): Rotta` e `useRotta(): Rotta`, che ascolta `hashchange`.
  - `CHIAVE = "platino.progressi.v1"`, `caricaProgressi(): Progressi`,
    `salvaProgressi(p: Progressi): void`. Non lanciano mai errori.
  - `useProgressi(): { progressi: Progressi; aggiorna(giocoId: string, p: ProgressiGioco): void }`:
    stato React che salva a ogni `aggiorna`.

- [ ] **Step 1: Scrivi i test che falliscono**

```ts
// ricerca.test.ts (usa giocoProva più una copia con id "altro", titolo "Àltro Titolo")
expect(normalizza("  Ràider  É ")).toBe("raider e");
expect(cercaGiochi(lista, "").map(g => g.id)).toEqual(["altro", "gioco-prova"]);
expect(cercaGiochi(lista, "   ").length).toBe(2);
expect(cercaGiochi(lista, "PROVA").map(g => g.id)).toEqual(["gioco-prova"]);
expect(cercaGiochi(lista, "altro").map(g => g.id)).toEqual(["altro"]);  // accento ignorato
expect(cercaGiochi(lista, "gdp").map(g => g.id)).toEqual(["gioco-prova"]); // alias
expect(cercaGiochi(lista, "zelda")).toEqual([]);

// rotte.test.ts
expect(leggiRotta("")).toEqual({ nome: "home" });
expect(leggiRotta("#/")).toEqual({ nome: "home" });
expect(leggiRotta("#/gioco/tomb-raider")).toEqual({ nome: "gioco", id: "tomb-raider" });
expect(leggiRotta("#/gioco/")).toEqual({ nome: "home" });
expect(leggiRotta("#/sconosciuta")).toEqual({ nome: "home" });

// locale.test.ts (Review Focus 3)
salvaProgressi({ x: nuoviProgressi("zero") }); expect(caricaProgressi().x.modalita).toBe("zero");
localStorage.setItem(CHIAVE, "{rotto"); expect(caricaProgressi()).toEqual({});
localStorage.setItem(CHIAVE, "42"); expect(caricaProgressi()).toEqual({});
vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("quota"); });
expect(() => salvaProgressi({})).not.toThrow();
```

- [ ] **Step 2: Esegui i test e verifica che falliscano**

Run: `npm test -- ricerca rotte locale`
Expected: FAIL, perché i moduli non esistono.

- [ ] **Step 3: Implementa i moduli con le firme indicate sopra**

- [ ] **Step 4: Esegui i test e verifica che passino**

Run: `npm test`
Expected: tutti i test PASS.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "Ricerca, rotte e salvataggio dei progressi sul dispositivo"
```

---

### Task 4: Home, App e tema scuro

**Files:**
- Create: `src/pagine/Home.tsx`, `src/styles.css`, `src/data/giochi.ts`
- Modify: `src/App.tsx`, `src/main.tsx`
- Test: `src/pagine/Home.test.tsx`

**Interfaces:**
- Consumes: `cercaGiochi` (Task 3), `percentuale` (Task 2), `useRotta` e `useProgressi` (Task 3).
- Produces:
  - `src/data/giochi.ts`: `export const elencoGiochi: Gioco[]`, da
    `import.meta.glob("./games/*.json", { eager: true })`. Finché il Task 6 non aggiunge la guida
    vera può essere vuoto.
  - `Home(props: { giochi: Gioco[]; progressi: Progressi })`
  - `App`: con `useRotta()` sceglie `Home` oppure `PaginaGioco`. Se l'id non esiste mostra la Home.
    Al Task 4, `PaginaGioco` è un segnaposto con solo il titolo; il Task 5 la completa.

- [ ] **Step 1: Scrivi i test che falliscono**

```tsx
render(<Home giochi={[giocoProva]} progressi={{}} />);
expect(screen.getByPlaceholderText("Cerca un gioco…")).toBeInTheDocument();
expect(screen.getByRole("link", { name: /Gioco di Prova/ })).toHaveAttribute("href", "#/gioco/gioco-prova");
expect(screen.queryByText("IN CORSO")).toBeNull();
await user.type(screen.getByPlaceholderText("Cerca un gioco…"), "zelda");
expect(screen.getByText("Guida non ancora disponibile")).toBeInTheDocument();
// con dei progressi il gioco appare in "IN CORSO" con la percentuale
render(<Home giochi={[giocoProva]} progressi={{ "gioco-prova": segnaPasso(giocoProva, nuoviProgressi("zero"), "p1") }} />);
expect(screen.getByText("IN CORSO")).toBeInTheDocument();
expect(screen.getByText("25%")).toBeInTheDocument();
```

- [ ] **Step 2: Esegui i test e verifica che falliscano**

Run: `npm test -- Home`
Expected: FAIL.

- [ ] **Step 3: Implementa `Home`, `App` e `styles.css`**

Lo stile segue lo schizzo "Home" della spec §7.1: sfondo scuro, una colonna, elementi toccabili
alti almeno 44px, safe-area. Con la ricerca attiva si nasconde "IN CORSO" e si mostra solo
la lista filtrata.

- [ ] **Step 4: Esegui i test e verifica che passino, poi controlla la build**

Run: `npm test && npm run build`
Expected: tutti i test PASS e la build termina senza errori.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "Home con ricerca e tema scuro"
```

---

### Task 5: Pagina del gioco

**Files:**
- Create: `src/pagine/PaginaGioco.tsx`, `src/componenti/Riepilogo.tsx`, `CosaFareOra.tsx`,
  `ElencoPassi.tsx`, `ElencoTrofei.tsx`, `ElencoFonti.tsx`, `Disaccordo.tsx`, `NomeTrofeo.tsx`
- Modify: `src/App.tsx` (usa la `PaginaGioco` vera), `src/styles.css`
- Test: `src/pagine/PaginaGioco.test.tsx`

**Interfaces:**
- Consumes: tutto `guida.ts` e `progressi.ts` (Task 2).
- Produces:
  - `PaginaGioco(props: { gioco: Gioco; progressi: ProgressiGioco | undefined; onCambia(p: ProgressiGioco): void })`
  - `NomeTrofeo(props: { trofeo: Trofeo })`: mostra "Trofeo nascosto" finché non lo tocchi, poi
    nome e descrizione. Lo stato non si salva. Va usato **ovunque** compare un trofeo.
  - `Disaccordo(props: { versioni: Versione[]; fonti: Fonte[] })`: riquadro
    "⚠ Le fonti non sono d'accordo" con ogni versione e il link alla sua fonte.

Comportamento, dagli schizzi della spec §7.1:
- **Senza progressi:**
  - mostra `Riepilogo`: "Platino in 1 partita: SÌ" oppure "NO (servono N partite)",
    "Ore: ~{ore} · Difficoltà: {difficolta}", "Mancabili: X · Online: Y", la nota se c'è e
    "Guida aggiornata il {data}" (formato `it-IT`);
  - pulsante "Inizio da zero", che chiama `onCambia(nuoviProgressi("zero"))`;
  - pulsante "L'ho già iniziato" disattivato, con la nota del passo 2.
- **Con progressi:**
  - intestazione con "← " verso `#/` e la percentuale;
  - `CosaFareOra` mostra:
    - "Fase N · Passo X di T", il testo, l'avviso in evidenza e i trofei del passo (con `NomeTrofeo`);
    - "più info ▾", che apre i dettagli;
    - il riquadro `Disaccordo`, se il passo ne ha uno;
    - il pulsante "✓ Fatto";
    - dopo un "Fatto", il pulsante "↩ Annulla", che toglie l'ultimo passo segnato;
    - sotto, "Prossimo mancabile: passo N".
    
    Se il passo attuale è `null`, mostra "Passi finiti" e i trofei mancanti.
  - Schede "Passi" "Trofei" "Fonti":
    - **Passi:** ogni passo si spunta con `segnaPasso`; il passo attuale è evidenziato.
    - **Trofei:** ordine consigliato, spunta con `segnaTrofeo`, filtro "solo mancanti",
      etichette mancabile, online e nascosto.
    - **Fonti:** i link, aperti in una nuova scheda con `rel="noopener"`, con la data di
      consultazione, più la data di aggiornamento della guida e l'elenco dei passi con un
      disaccordo.
  - Su schermi larghi (≥ 900px), `CosaFareOra` e le schede stanno su due colonne.

- [ ] **Step 1: Scrivi i test che falliscono**

Prepara un piccolo componente di prova che tiene i progressi in uno stato React e li passa a
`PaginaGioco`, così i clic aggiornano la pagina.

```tsx
// prima volta
expect(screen.getByText("Platino in 1 partita: SÌ")).toBeInTheDocument();
expect(screen.getByText(/Mancabili: 1 · Online: 1/)).toBeInTheDocument();
expect(screen.getByRole("button", { name: "L'ho già iniziato" })).toBeDisabled();
await user.click(screen.getByRole("button", { name: "Inizio da zero" }));
// cosa fare ora
expect(screen.getByText("Fase 1 · Passo 1 di 4")).toBeInTheDocument();
expect(screen.getByText("Completa il capitolo 1.")).toBeInTheDocument();
expect(screen.getByText("Prossimo mancabile: passo 2")).toBeInTheDocument();
await user.click(screen.getByRole("button", { name: "✓ Fatto" }));
expect(screen.getByText("Nel capitolo 2 raccogli il diario.")).toBeInTheDocument();
expect(screen.getByText("Mancabile: diario prima del boss.")).toBeInTheDocument();
expect(screen.getByText("⚠ Le fonti non sono d'accordo")).toBeInTheDocument();
expect(screen.getByText("25%")).toBeInTheDocument();
// Review Focus 1: Annulla dopo un tocco di troppo
await user.click(screen.getByRole("button", { name: "✓ Fatto" }));     // segna p2 per sbaglio
await user.click(screen.getByRole("button", { name: "↩ Annulla" }));
expect(screen.getByText("Nel capitolo 2 raccogli il diario.")).toBeInTheDocument();
expect(screen.getByText("25%")).toBeInTheDocument();
// Review Focus 4: il trofeo nascosto di p3 è coperto anche in "Cosa fare ora"
await user.click(screen.getByRole("button", { name: "✓ Fatto" }));     // p2 → ora siamo su p3
expect(screen.queryByText("Secret Ending")).toBeNull();
expect(screen.getAllByText("Trofeo nascosto").length).toBeGreaterThan(0);
await user.click(screen.getByRole("button", { name: /più info/ }));
expect(screen.getByText("Circa 8 ore.")).toBeInTheDocument();
// Review Focus 5: tutti i passi fatti
await user.click(screen.getByRole("button", { name: "✓ Fatto" }));     // p3
await user.click(screen.getByRole("button", { name: "✓ Fatto" }));     // p4
expect(screen.getByText("Passi finiti")).toBeInTheDocument();
expect(screen.getByText("100%")).toBeInTheDocument();
// schede
await user.click(screen.getByRole("tab", { name: "Trofei" }));
await user.click(screen.getByRole("checkbox", { name: "solo mancanti" }));
expect(screen.queryByText("First")).toBeNull();
await user.click(screen.getByRole("tab", { name: "Fonti" }));
expect(screen.getByRole("link", { name: /Fonte Uno/ })).toHaveAttribute("href", "https://esempio.it/1");
```

- [ ] **Step 2: Esegui i test e verifica che falliscano**

Run: `npm test -- PaginaGioco`
Expected: FAIL.

- [ ] **Step 3: Implementa la pagina e i componenti con le props indicate sopra**

Le schede usano `role="tablist"`, `role="tab"` e `aria-selected`.

- [ ] **Step 4: Esegui i test e verifica che passino, poi controlla la build**

Run: `npm test && npm run build`
Expected: tutti i test PASS e la build termina senza errori.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "Pagina del gioco: riepilogo, cosa fare ora, passi, trofei, fonti"
```

---

### Task 6: Guida di Tomb Raider: Definitive Edition

**Files:**
- Create: `src/data/games/tomb-raider-definitive-edition.json`
- Test: `src/data/giochi.test.ts`

**Interfaces:**
- Consumes: `validaGuida` (Task 1) e `elencoGiochi` (Task 4).
- Produces: la prima guida vera, con id `tomb-raider-definitive-edition`,
  alias `["Tomb Raider 2013", "Tomb Raider DE"]` e piattaforma `PS4`.

- [ ] **Step 1: Scrivi il test che fallisce**

```ts
test("ci sono le guide attese", () =>
  expect(elencoGiochi.map(g => g.id)).toContain("tomb-raider-definitive-edition"));
test.each(elencoGiochi.map(g => [g.id, g]))("guida %s valida", (_id, g) =>
  expect(validaGuida(g)).toEqual([]));
```

- [ ] **Step 2: Esegui il test e verifica che fallisca**

Run: `npm test -- giochi`
Expected: FAIL, perché la guida non c'è.

- [ ] **Step 3: Scegli le fonti e controlla le regole**

Candidate: la guida trofei di PowerPyx, PlayStationTrophies.org, PSNProfiles, Gamer Guides e il
wiki di Tomb Raider. Per ognuna leggi `/robots.txt` e i termini d'uso. Usa solo quelle che non
vietano la lettura e almeno 2 fonti in tutto. Annota nel messaggio di commit quali hai escluso
e perché.

- [ ] **Step 4: Scrivi la guida**

- Contenuto: tutti i 51 trofei, con i nomi inglesi ufficiali e una descrizione in italiano
  scritta da zero.
- Fasi come nelle roadmap delle fonti: storia, pulizia di collezionabili, sfide e tombe,
  multiplayer.
- Il trofeo mancabile ha `avviso` e `recupero`.
- I 15 trofei online sono marcati `online: true`. Nel `riepilogo.note` va lo stato dei server,
  oppure "Stato dei server online non verificato".
- Ore e difficoltà dalle fonti. Se non sono d'accordo, metti un intervallo e la nota.
- Rispetta le regole della spec §7.4: niente frasi copiate, niente spoiler, un'azione per passo.

- [ ] **Step 5: Esegui i test e verifica che passino**

Run: `npm test`
Expected: tutti i test PASS, compreso "guida tomb-raider-definitive-edition valida".

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "Guida di Tomb Raider: Definitive Edition"
```

---

### Task 7: Installabile sul telefono e pubblicata

**Files:**
- Create: `public/icon.svg`, le icone PNG generate (`pwa-192x192.png`, `pwa-512x512.png`,
  `apple-touch-icon-180x180.png`, `maskable-icon-512x512.png`), `.github/workflows/pages.yml`
- Modify: `vite.config.ts`, `index.html`, `package.json`

**Interfaces:**
- Consumes: l'app completa (Task 1-6).
- Produces: l'URL `https://simpao-g.github.io/playstation-trophies/`.

- [ ] **Step 1: Configura la PWA**

- Aggiungi `vite-plugin-pwa` con `registerType: "autoUpdate"` e questo manifest:
  `name: "Platino"`, `short_name: "Platino"`, `display: "standalone"`, `start_url: "./"`,
  `scope: "./"`, colore di sfondo e del tema uguali a quello del tema scuro, più le icone.
- Il workbox mette in cache tutti gli asset della build, così la guida resta leggibile offline.
- Genera le icone da `public/icon.svg` con `npx @vite-pwa/assets-generator --preset minimal-2023 public/icon.svg`.
- In `index.html` aggiungi:
  - `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`
  - `apple-mobile-web-app-capable`
  - `apple-mobile-web-app-status-bar-style = black-translucent`
  - `<link rel="apple-touch-icon" href="apple-touch-icon-180x180.png">`
  - `lang="it"`

- [ ] **Step 2: Verifica la build**

Run: `npm run build && ls dist`
Expected: in `dist` ci sono `manifest.webmanifest`, `sw.js` e `index.html`. Gli URL degli asset
iniziano con `/playstation-trophies/`.

- [ ] **Step 3: Controllo visivo con Playwright, a dimensione iPhone (390×844)**

Avvia `npm run preview`. Con Playwright apri:
- la Home, cerca "tomb" e apri il gioco;
- premi "Inizio da zero" e poi "✓ Fatto";
- passa per le schede Trofei e Fonti.

Fai uno screenshot di ogni schermata (`deviceScaleFactor: 1`) e controllalo.

Expected:
- niente scorrimento orizzontale;
- "Cosa fare ora" visibile senza scorrere;
- pulsanti alti almeno 44px;
- nessun errore nella console.

- [ ] **Step 4: Workflow di GitHub Pages**

Crea `.github/workflows/pages.yml`:
- si avvia a ogni push sul branch `claude/intelligent-lamport-r6kdpa` (oggi il branch
  predefinito) e anche a mano, con `workflow_dispatch`;
- job: `actions/checkout`, `actions/setup-node` (Node 22, cache npm), `npm ci`, `npm test`,
  `npm run build`, `actions/upload-pages-artifact` (path `dist`), `actions/deploy-pages`;
- permessi `pages: write` e `id-token: write`.

- [ ] **Step 5: Commit e push**

```bash
git add -A && git commit -m "PWA installabile e pubblicazione su GitHub Pages"
git push -u origin claude/intelligent-lamport-r6kdpa
```

- [ ] **Step 6: Il proprietario attiva le Pages, poi verifica la pubblicazione**

Questa API non si raggiunge da qui. Chiedi al proprietario di aprire Settings → Pages e di
scegliere Source: **GitHub Actions**. Poi rilancia il workflow e controlla con
`gh api repos/Simpao-G/playstation-trophies/actions/runs?per_page=1`.

Expected: l'ultima esecuzione ha `conclusion: "success"`. L'URL risponde, dal browser
Playwright, con la Home dell'app.

- [ ] **Step 7: Consegna al proprietario**

Mandagli:
- il link;
- come installarla: in Safari, Condividi → Aggiungi alla schermata Home;
- cosa provare: cercare il gioco, "Inizio da zero", "Fatto" e "Annulla", le schede, la
  chiusura e riapertura dell'app per vedere che i progressi restano;
- un avviso: su iPhone e iPad i progressi sono ancora separati, si sincronizzeranno al passo 3.
