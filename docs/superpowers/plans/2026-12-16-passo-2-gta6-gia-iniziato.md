# Passo 2 — GTA 6 e "L'ho già iniziato": piano di implementazione

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** chi ha già iniziato un gioco sceglie a che punto è e quali trofei ha, e l'app avvisa
dei mancabili forse persi spiegando come recuperarli. Si aggiunge la seconda guida, GTA 6, con
i punti in cui le fonti non sono d'accordo.

**Architecture:** come al passo 1. La logica nuova sono funzioni pure in
`src/logica/progressi.ts`. La procedura "L'ho già iniziato" è un componente a due schermate
dentro la pagina del gioco: nessuna rotta nuova, e niente si salva finché non si conferma.
L'avviso "Mancabile perso?" è un componente a parte, mostrato sotto "Cosa fare ora". La guida
di GTA 6 è un nuovo file JSON in `src/data/games/`.

**Tech Stack:** quello del passo 1 (React 19, TypeScript, Vite, Vitest + Testing Library,
GitHub Pages). Nessuna dipendenza nuova.

**Spec:** `docs/superpowers/specs/2026-12-16-app-platino-design.md` (§7.1 "L'ho già iniziato",
§7.2, §7.4, §8 passo 2)

## Global Constraints

- Tutto ciò che vale al passo 1 resta valido: italiano, nomi dei trofei in inglese, `testo` ≤ 140,
  `dettagli` ≤ 400, `avviso` ≤ 140, elementi toccabili alti almeno **44px**, tema scuro,
  trofei nascosti coperti ovunque appaiano, nessun segreto nel progetto.
- Percentuale = trofei presi ÷ trofei totali, **platino escluso**.
- "L'ho già iniziato" (spec §7.1):
  1. "A che punto sei?": scegli l'ultimo passo completato; tutti i passi fino a quello vengono
     segnati come fatti.
  2. "Quali trofei hai già?": spunti i trofei.
  3. Un mancabile di un passo già superato e non spuntato fa comparire "Mancabile perso?" con
     il suo testo di recupero.
- Guide (spec §7.4): niente frasi copiate, niente spoiler ("Completa il capitolo 5", non cosa
  succede), ogni passo ha almeno una fonte, robots.txt e termini d'uso rispettati. Quando le
  fonti non sono d'accordo si mostrano tutte le versioni, ognuna con la sua fonte.
- Testi fissi nuovi: "A che punto sei?", "Scegli l'ultimo passo che hai completato.", "Avanti",
  "Annulla", "Quali trofei hai già?", "Indietro", "Conferma", "⚠ Mancabile perso?",
  "Se invece ce l'hai, spuntalo nella scheda Trofei."

**Scelte del piano (non nella spec):**
- In "Quali trofei hai già?" i trofei dei passi completati sono già spuntati, **tranne i
  mancabili**: quelli vanno spuntati a mano, così l'avviso non sparisce per un tocco frettoloso.
  Testo sotto il titolo: "Ho spuntato i trofei dei passi che hai completato. I mancabili
  spuntali solo se li hai davvero."
- I trofei confermati nella procedura restano anche se poi togli la spunta a un passo: per quei
  passi `aggiunti[passoId]` vale `[]`.
- Un trofeo è "superato" quando **tutti** i passi che lo citano sono fatti. "Mancabile perso?"
  vale in tutte e due le modalità: anche con "Inizio da zero", chi toglie a mano un mancabile
  di un passo fatto vede l'avviso.
- Se le fonti danno difficoltà o ore diverse, nel riepilogo si scrivono tutte e due con il nome
  della fonte, nel campo di testo che esiste già: nessun campo nuovo.
- Niente "ricomincia" o cambio di modalità in questo passo.

## Review Focus

1. Togliere la spunta a un passo segnato da "L'ho già iniziato" non deve togliere i trofei
   confermati → test in Task 1.
2. Un mancabile di un passo non ancora raggiunto non è "perso" → test in Task 1.
3. Scegliere l'ultimo passo della guida porta a "Passi finiti", senza errori → test in Task 2.
4. I nomi dei trofei nascosti restano coperti nelle schermate nuove, e nessun testo di recupero
   li nomina → test in Task 1 (regola della guida) e in Task 2 (avviso).
5. Uscire a metà procedura ("Annulla" o freccia indietro) non salva niente; "Indietro" tiene
   il passo scelto e le spunte → test in Task 2.

---

### Task 1: Logica di "L'ho già iniziato" e dei mancabili persi

**Files:**
- Modify: `src/logica/progressi.ts`, `src/logica/validaGuida.ts`
- Test: `src/logica/progressi.test.ts`, `src/logica/validaGuida.test.ts`

**Interfaces:**
- Consumes: `passiInOrdine`, `trofeiInOrdine` (`src/logica/guida.ts`); `ProgressiGioco` con
  `aggiunti?: Record<string, string[]>`; `segnaPasso`, `segnaTrofeo`, `passoAttuale`.
- Produces:
  - `trofeiProposti(g: Gioco, ultimoPassoId: string): string[]`: id dei trofei citati dai
    passi fino a `ultimoPassoId` compreso, in ordine, senza doppioni, **senza mancabili né
    platino**.
  - `iniziaDa(g: Gioco, ultimoPassoId: string, trofeiGiaPresi: string[], ora?: Date): ProgressiGioco`:
    modalità `"iniziato"`; `passiFatti` = id dei passi fino a `ultimoPassoId` compreso, in
    ordine; `trofeiPresi` = `trofeiGiaPresi` senza doppioni; `aggiunti` = `[]` per ognuno di
    quei passi.
  - `mancabiliPersi(g: Gioco, p: ProgressiGioco): Trofeo[]`: trofei con `mancabile`, non presi,
    citati da almeno un passo e con tutti i passi che li citano fatti; in ordine consigliato.
  - `validaGuida`: nuova regola. Il `recupero` di un trofeo non deve contenere il nome di un
    trofeo nascosto (senza distinguere maiuscole e minuscole).

- [ ] **Step 1: Scrivi i test che falliscono** (in `progressi.test.ts`, con `giocoProva` e `ora` già presenti)

```ts
test("iniziaDa segna fatti i passi fino a quello scelto, compreso", () => {
  const p = iniziaDa(giocoProva, "p2", ["t1", "t1"], ora);
  expect(p.modalita).toBe("iniziato");
  expect(p.passiFatti).toEqual(["p1", "p2"]);
  expect(p.trofeiPresi).toEqual(["t1"]);
  expect(passoAttuale(giocoProva, p)?.passo.id).toBe("p3");
});
test("iniziaDa con l'ultimo passo: nessun passo attuale", () =>
  expect(passoAttuale(giocoProva, iniziaDa(giocoProva, "p4", [], ora))).toBeNull());
test("togliere un passo segnato da iniziaDa non toglie i trofei confermati", () => {
  const p = segnaPasso(giocoProva, iniziaDa(giocoProva, "p2", ["t1", "t3"], ora), "p2", ora);
  expect(p.passiFatti).toEqual(["p1"]);
  expect(p.trofeiPresi).toEqual(["t1", "t3"]);
});
test("trofeiProposti: trofei dei passi completati, tranne i mancabili", () => {
  expect(trofeiProposti(giocoProva, "p1")).toEqual(["t1"]);
  expect(trofeiProposti(giocoProva, "p3")).toEqual(["t1", "t2"]);
});
test("mancabiliPersi: mancabile di un passo superato e non spuntato", () => {
  expect(mancabiliPersi(giocoProva, iniziaDa(giocoProva, "p2", ["t1"], ora)).map((t) => t.id)).toEqual(["t3"]);
  expect(mancabiliPersi(giocoProva, iniziaDa(giocoProva, "p2", ["t1", "t3"], ora))).toEqual([]);
});
test("mancabiliPersi: il passo del mancabile non è ancora raggiunto", () =>
  expect(mancabiliPersi(giocoProva, iniziaDa(giocoProva, "p1", ["t1"], ora))).toEqual([]));
test("mancabiliPersi vale anche partendo da zero", () => {
  let p = segnaPasso(giocoProva, nuoviProgressi("zero", ora), "p1", ora);
  p = segnaPasso(giocoProva, p, "p2", ora);
  p = segnaTrofeo(p, "t3", ora); // tolto a mano
  expect(mancabiliPersi(giocoProva, p).map((t) => t.id)).toEqual(["t3"]);
});
```

E in `validaGuida.test.ts`:

```ts
test("il recupero non svela il nome di un trofeo nascosto", () => {
  const errori = conModifica((g) => { trofeo(g, "t3").recupero = "Rigioca fino a secret ending."; });
  expect(errori.some((e) => e.includes("t3") && e.includes("t2"))).toBe(true);
});
```

- [ ] **Step 2: Esegui i test e verifica che falliscano**

Run: `npx vitest run src/logica`
Expected: FAIL, perché `iniziaDa`, `trofeiProposti` e `mancabiliPersi` non esistono e la regola
sul recupero manca.

- [ ] **Step 3: Implementa le tre funzioni in `progressi.ts` e la regola in `validaGuida.ts`**

Le firme e le regole sono quelle del blocco Interfaces. Il messaggio della regola segue lo stile
che c'è già: `Trofeo "<id>": il recupero svela il nome del trofeo nascosto "<id nascosto>"`.

- [ ] **Step 4: Esegui tutti i test e verifica che passino**

Run: `npm test && npx tsc --noEmit`
Expected: tutti PASS, nessun errore di tipi. La guida di Tomb Raider resta valida.

- [ ] **Step 5: Commit**

```bash
git add src/logica && git commit -m "Logica di «L'ho già iniziato» e dei mancabili persi"
```

---

### Task 2: Schermate di "L'ho già iniziato" e avviso "Mancabile perso?"

**Files:**
- Create: `src/componenti/GiaIniziato.tsx`, `src/componenti/MancabiliPersi.tsx`
- Modify: `src/pagine/PaginaGioco.tsx`, `src/styles.css`
- Test: `src/pagine/PaginaGioco.test.tsx`

**Interfaces:**
- Consumes: `iniziaDa`, `trofeiProposti`, `mancabiliPersi` (Task 1); `passiInOrdine`;
  `ElencoTrofei` (lista dei trofei con spunte "Preso: …"); `NomeTrofeo`.
- Produces:
  - `GiaIniziato({ gioco, onConferma, onAnnulla }: { gioco: Gioco; onConferma(p: ProgressiGioco): void; onAnnulla(): void })`.
    Due schermate:
    - "A che punto sei?": un `fieldset` per fase, con `legend` = titolo della fase, e un
      pulsante radio per passo con etichetta `"<numero>. <testo>"`. Il numero è quello di
      `passiInOrdine`. Pulsanti "Annulla" e "Avanti"; "Avanti" è disattivato finché non scegli.
    - "Quali trofei hai già?": il testo della scelta del piano, la lista dei trofei (riusa
      `ElencoTrofei` con un `ProgressiGioco` provvisorio) e i pulsanti "Indietro" e "Conferma".
      "Avanti" calcola `trofeiProposti` solo se il passo scelto è cambiato dall'ultima volta,
      così "Indietro" e poi "Avanti" non perdono le spunte. "Conferma" chiama
      `onConferma(iniziaDa(...))`.
  - `MancabiliPersi({ trofei }: { trofei: Trofeo[] })`: non mostra niente se la lista è vuota.
    Altrimenti mostra `section aria-label="Mancabile perso?"` con il titolo "⚠ Mancabile perso?"
    e, per ogni trofeo, `NomeTrofeo` (i nascosti restano coperti) e il suo `recupero`. In fondo:
    "Se invece ce l'hai, spuntalo nella scheda Trofei."
  - `PaginaGioco`: "L'ho già iniziato" diventa attivo e la nota sotto il pulsante sparisce.
    `MancabiliPersi` va sotto "Cosa fare ora", prima di "Prossimo mancabile".

- [ ] **Step 1: Scrivi i test che falliscono** (usa `Prova` e `scheda()` che ci sono già)

```tsx
test("L'ho già iniziato: passo, trofei, avviso del mancabile perso", async () => {
  // Prova senza progressi → clic "L'ho già iniziato"
  // heading "A che punto sei?"; button "Avanti" disattivato
  // radio "2. Nel capitolo 2 raccogli il diario." → "Avanti"
  // heading "Quali trofei hai già?"; checkbox "Preso: First" spuntata; "Preso: Missable" no
  // "Conferma" → scheda(): "Fase 1 · Passo 3 di 4" e "Finisci la storia."; "25%"
  // region "Mancabile perso?" contiene "Missable" e "Selezione capitolo dopo la storia"
});
test("spuntare il mancabile toglie l'avviso", async () => {
  // iniziali { modalita: "iniziato", passiFatti: ["p1","p2"], trofeiPresi: ["t1"], modificato: "" }
  // la region "Mancabile perso?" c'è → scheda Trofei → clic "Preso: Missable" → la region non c'è più
});
test("Indietro tiene il passo scelto e le spunte", async () => {
  // radio "3. Finisci la storia." → Avanti → togli "Preso: First" → Indietro
  // radio "3. …" ancora selezionato → Avanti → "Preso: First" ancora non spuntata
});
test("Annulla non salva niente", async () => {
  // render(<PaginaGioco gioco={giocoProva} progressi={undefined} onCambia={spia} />) con spia = vi.fn()
  // "L'ho già iniziato" → "Annulla" → "Inizio da zero" visibile; spia mai chiamata
});
test("mancabile perso nascosto: il nome resta coperto", () => {
  // copia di giocoProva con t3.nascosto = true; iniziali con passiFatti ["p1","p2"], trofeiPresi ["t1"]
  // dentro la region "Mancabile perso?": "Trofeo nascosto" sì, "Missable" no
});
test("scegliere l'ultimo passo porta a Passi finiti", async () => {
  // radio "4. Vinci una partita online." → Avanti → Conferma → "Passi finiti" visibile
});
```

Ogni commento è un'asserzione da scrivere con `getByRole`/`getByText` (scegli `within` dove lo
stesso testo compare due volte).

- [ ] **Step 2: Esegui i test e verifica che falliscano**

Run: `npx vitest run src/pagine/PaginaGioco.test.tsx`
Expected: FAIL, perché "L'ho già iniziato" è disattivato e i componenti nuovi non esistono.

- [ ] **Step 3: Implementa `GiaIniziato`, `MancabiliPersi` e i cambi a `PaginaGioco`**

Stile: ogni riga con il pulsante radio è una `label` alta almeno 44px, come le righe dei passi.
L'avviso usa il colore `--avviso` che c'è già. La freccia indietro della testata resta un link
alla Home, quindi uscire a metà non salva niente.

- [ ] **Step 4: Esegui tutti i test e verifica che passino**

Run: `npm test && npx tsc --noEmit`
Expected: tutti PASS.

- [ ] **Step 5: Controllo nel browser**

Run: `npm run build`, poi `npx vite preview --port 4173`, poi uno script Playwright: Tomb Raider →
"L'ho già iniziato" → scegli il passo 3 → Avanti → Conferma. Lo script misura a 390×844 e a
1180×820.
Expected: niente scorrimento orizzontale, nessun errore in console. Pulsanti radio, "Avanti",
"Indietro", "Conferma" e spunte alti ≥ 44px. Dopo la conferma compare "Mancabile perso?" con i
mancabili dei passi 1-3 non spuntati.

- [ ] **Step 6: Commit**

```bash
git add src && git commit -m "Schermate di «L'ho già iniziato» e avviso «Mancabile perso?»"
```

---

### Task 3: Guida di GTA 6

**Files:**
- Create: `src/data/games/gta-6.json`
- Test: `src/data/giochi.test.ts`

**Interfaces:**
- Consumes: `validaGuida` (con la regola del Task 1), `elencoGiochi`, `cercaGiochi`.
- Produces: guida con id `gta-6`, titolo "Grand Theft Auto VI", alias
  `["GTA 6", "GTA VI", "GTA6"]` e piattaforma `PS5`.

- [ ] **Step 1: Scrivi i test che falliscono**

```ts
test("c'è la guida di GTA 6", () =>
  expect(elencoGiochi.map((g) => g.id)).toContain("gta-6"));
test("si trova cercando «gta vi»", () =>
  expect(cercaGiochi(elencoGiochi, "gta vi").map((g) => g.id)).toEqual(["gta-6"]));
```

Il test `test.each` "guida %s valida" che c'è già controlla anche la guida nuova.

- [ ] **Step 2: Esegui i test e verifica che falliscano**

Run: `npx vitest run src/data`
Expected: FAIL, perché la guida non c'è.

- [ ] **Step 3: Leggi le fonti**

- PowerPyx: la roadmap è già salvata in `scratchpad/gta/pp.txt`.
- GTABase e KeenGamer: robots.txt già controllati e permessi. KeenGamer permette solo la lettura
  su richiesta dell'utente (Claude-User), che è il nostro caso. Leggi le loro guide ai trofei.
- Nessun altro sito senza prima leggere il suo robots.txt.

- [ ] **Step 4: Scrivi la guida**

- **Trofei:** tutti i 55 (1 platino, 2 oro, 6 argento, 46 bronzo) con i nomi inglesi ufficiali e
  una descrizione in italiano scritta da zero. I trofei della storia che le fonti danno come
  nascosti hanno `nascosto: true`. Nessun trofeo online.
- **Fasi**, come nella roadmap di PowerPyx:
  1. storia e missioni facoltative, con scansione di veicoli e animali strada facendo;
  2. checklist del 100% e 70 sfide su 80;
  3. "Strangers & Freaks" e pulizia.
  I passi della storia dicono "Completa il capitolo N": niente nomi di missioni che svelano la
  trama.
- **Riepilogo:** `partiteNecessarie: 1`, ore e difficoltà dalle fonti. Se le fonti non sono
  d'accordo, metti le due versioni con il nome della fonte, per esempio
  "4/10 (PowerPyx) · 7/10 (…)". `note`: "Niente trucchi: disattivano trofei e salvataggi."
- **Disaccordi:** "Positive Mental Attitude". Per PowerPyx bastano 15 meditazioni su 18, quindi
  saltare quella del capitolo 1 non lo fa perdere. Se un'altra fonte permessa lo dà per
  mancabile, mettilo come `disaccordo` nel passo del capitolo 1, ognuna con la sua fonte. Segna
  il trofeo `mancabile` con un `recupero`: è la scelta prudente, la stessa fatta per Tomb Raider.
- **Collezionabili:** nessuna lista dei singoli pezzi. Il passo rimanda alla mappa della fonte.
- **Regole §7.4:** niente frasi copiate, niente spoiler, ogni passo con una fonte. La regola
  della guida impedisce di nominare i trofei nascosti nei passi e nei recuperi.

- [ ] **Step 5: Esegui i test e verifica che passino**

Run: `npm test && npm run build`
Expected: tutti PASS, compreso "guida gta-6 valida"; la build riesce.

- [ ] **Step 6: Commit e pubblicazione**

```bash
git add src/data && git commit -m "Guida di GTA 6"
git push -u origin claude/intelligent-lamport-r6kdpa
```

Expected: il workflow Pages finisce con `success`. Sul sito pubblicato "gta" trova GTA 6 e la sua
pagina si apre senza errori (controllo con Playwright).
