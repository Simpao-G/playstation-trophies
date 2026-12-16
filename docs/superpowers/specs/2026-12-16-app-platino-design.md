# App Platino — progetto della versione 1

Data: 16 dicembre 2026 · Stato: **da approvare**

## 1. Cos'è e perché

Una web app personale per platinare i giochi su PS5, compresi i giochi PS4 che si giocano su PS5.
La usa **una sola persona**: il proprietario.

Oggi il proprietario usa PowerPyx, ma le sue guide sono **troppo lunghe** da leggere mentre gioca.
L'app deve dire in poche righe **cosa fare adesso** e tenere il conto di quello che è già fatto.
Si usa da iPhone e iPad, con il gioco acceso.

**Obiettivo finale (non nella versione 1):** cerchi un gioco qualsiasi e la guida è già pronta,
nata dall'unione di più fonti.

## 2. Obiettivi della versione 1

- **Lista dei giochi e ricerca.** La ricerca ignora maiuscole e accenti. Un gioco senza guida
  mostra "Guida non ancora disponibile".
- **Pagina del gioco** con:
  - un riepilogo: platino in una sola partita sì/no (e quante partite servono), ore stimate,
    difficoltà, numero di trofei mancabili e di trofei online;
  - la scelta tra **"Inizio da zero"** e **"L'ho già iniziato"**;
  - la scheda **"Cosa fare ora"**, che mostra solo il passo attuale;
  - l'**elenco dei trofei in ordine consigliato**.
- **Checklist.** Segni i passi e i trofei fatti e vedi la percentuale.
- **Fonti.** Ogni guida ha i link alle fonti. Quando due fonti dicono cose diverse, l'app lo segnala.
- **Pensata per il telefono.** Si installa sulla schermata Home (PWA) e funziona su iPhone e iPad.
- **Due giochi di prova:** Tomb Raider: Definitive Edition (PS4) e GTA 6 (PS5).

## 3. Fuori dalla versione 1

- Raccolta automatica delle guide e guide per qualsiasi gioco.
- Collegamento all'account PSN (elenco trofei automatico, trofei spuntati da soli).
- Altri utenti, pagine pubbliche, notifiche, Xbox.
- Checklist dei singoli collezionabili: la guida rimanda alla mappa della fonte.

## 4. Cose da evitare: sarebbe un fallimento anche se funziona

- **Guide lunghe come PowerPyx.** Se per sapere cosa fare bisogna scorrere, abbiamo fallito.
- Copiare i testi delle fonti, oppure non mettere il link.
- Ignorare robots.txt o i termini d'uso di un sito.
- Perdere i progressi.
- Pulsanti piccoli o difficili da toccare con il controller in mano.
- Spoiler della storia mostrati senza volerlo.

## 5. Vincoli

- Un solo utente.
- **Il progetto su GitHub è pubblico**: nessun codice segreto nel progetto. La chiave pubblica
  di Supabase può starci, perché i dati sono protetti dalle regole di accesso del database.
- Deve funzionare in Safari su iPhone e iPad, anche come app installata sulla Home.
- Testi dell'app e delle guide in italiano.
- Le guide sono riassunti scritti da zero, con il link alla fonte. Prima di leggere un sito si
  controllano il suo robots.txt e i suoi termini d'uso.

## 6. Strade considerate

| Strada | Pro | Contro |
|---|---|---|
| **A. App leggera (React + Vite)** ✅ scelta | Semplice e veloce. Si installa sulla Home. Pubblicazione gratuita. | Le parti "dietro le quinte" future (raccolta guide, PSN) vanno fatte a parte, con le funzioni di Supabase. |
| B. App completa (Next.js) | App e parti dietro le quinte nello stesso progetto. | Più complessa da subito, account in più. I vantaggi arrivano solo nelle ultime fasi. |
| C. HTML semplice | Nessuno strumento. | Diventa disordinata appena crescono le funzioni. |

Il proprietario ha scelto la **A**.

## 7. Come funziona

### 7.1 Schermate

**Home**

```
┌─────────────────────────────┐
│ 🏆 Platino                  │
│ [ 🔍 Cerca un gioco…      ] │
│                             │
│ IN CORSO                    │
│ Tomb Raider DE      42% ▓▓░ │
│                             │
│ TUTTI                       │
│ GTA 6                       │
└─────────────────────────────┘
```

**Pagina del gioco, prima volta**

```
┌─────────────────────────────┐
│ ← Tomb Raider DE            │
│ Platino in 1 partita: SÌ    │
│ Ore: ~15-20 · Diff.: 3/10   │
│ Mancabili: 1 · Online: 15   │
│ [ Inizio da zero         ]  │
│ [ L'ho già iniziato      ]  │
└─────────────────────────────┘
```

**Pagina del gioco, in corso**

```
┌─────────────────────────────┐
│ ← Tomb Raider DE    42% ▓▓░ │
├─────────────────────────────┤
│ COSA FARE ORA               │
│ Fase 1 · Passo 3 di 12      │
│ Completa il capitolo 2.     │
│ ⚠ Mancabile: …              │
│   più info ▾    [ ✓ Fatto ] │
├─────────────────────────────┤
│ Prossimo mancabile: passo 5 │
│ [Passi] [Trofei] [Fonti]    │
└─────────────────────────────┘
```

I numeri negli schizzi sono esempi: i valori veri arrivano dalla guida.

- **Cosa fare ora** è il primo passo non fatto, in ordine. Sotto c'è "Prossimo mancabile: passo N",
  cioè il primo passo non fatto che ha un avviso mancabile. Quando tutti i passi sono fatti,
  la scheda dice "Passi finiti" ed elenca gli eventuali trofei che mancano.
- **Il riepilogo** conta mancabili e online a partire dalle etichette dei trofei e mostra la data
  di aggiornamento della guida.
- **Passi:** tutti i passi divisi per fase. Quelli fatti sono spuntati e il passo attuale è
  evidenziato.
- **Trofei:** in ordine consigliato, con un filtro "solo mancanti". Ogni trofeo ha delle
  etichette: mancabile, online, nascosto.
- **Fonti:** i link, con la data in cui sono state consultate, e l'elenco dei punti in cui le
  fonti non sono d'accordo.
- **Su iPad**, in orizzontale, "Cosa fare ora" e l'elenco a schede stanno uno accanto all'altro.

**"L'ho già iniziato"**

1. "A che punto sei?" Scegli l'ultimo passo completato da un elenco di fasi e passi. Tutti i passi
   precedenti vengono segnati come fatti.
2. "Quali trofei hai già?" Spunti i trofei dall'elenco.
3. Se un trofeo mancabile di un passo già superato non è spuntato, l'app mostra un avviso
   "Mancabile perso?" e spiega come recuperarlo: selezione del capitolo, vecchio salvataggio
   o nuova partita.

### 7.2 Come è fatta una guida

Ogni gioco è un file JSON nel progetto, scritto a mano in questa fase, per esempio
`src/data/games/tomb-raider-definitive-edition.json`. Un file indice elenca i giochi.

```ts
type Gioco = {
  id: string;                 // "tomb-raider-definitive-edition"
  titolo: string;
  piattaforma: "PS5" | "PS4";
  aggiornata: string;         // data dell'ultimo aggiornamento della guida
  riepilogo: {
    partiteNecessarie: number;  // 1 = platino in una sola partita
    ore: string;                // "15-20"
    difficolta: string;         // "3/10"
    note?: string;              // es. "Server online non verificati"
  };
  fonti: { id: string; nome: string; url: string; consultata: string }[];
  trofei: {
    id: string;
    nome: string;               // nome ufficiale (in inglese, come nelle fonti)
    descrizione: string;        // in italiano, breve
    tipo: "platino" | "oro" | "argento" | "bronzo";
    nascosto?: boolean;         // nome e descrizione coperti finché non li tocchi
    mancabile?: boolean;
    online?: boolean;
    recupero?: string;          // come recuperarlo se perso (solo per i mancabili)
  }[];
  fasi: {
    id: string;
    titolo: string;             // "Fase 1: storia"
    passi: {
      id: string;
      testo: string;            // massimo 140 caratteri
      dettagli?: string;        // massimo 400 caratteri, si apre con "più info"
      avviso?: string;          // avviso mancabile, in evidenza
      trofei: string[];         // id dei trofei che si prendono in questo passo
      fonti: string[];          // id delle fonti (almeno una)
      disaccordo?: { testo: string; fonte: string }[]; // le versioni diverse, ognuna con la sua fonte
    }[];
  }[];
};
```

- **Ordine consigliato dei trofei:** segue l'ordine dei passi in cui si prendono. I trofei che
  non appartengono a nessun passo vanno in fondo.
- I limiti di lunghezza e le regole (ogni passo ha almeno una fonte, ogni trofeo esiste, gli id
  sono unici) sono **controllati da test automatici**. Una guida troppo lunga non passa.

### 7.3 Progressi

- Per ogni gioco si salvano: la modalità (da zero / già iniziato), i passi fatti, i trofei presi
  e la data dell'ultima modifica.
- Segnare un passo come fatto spunta anche i suoi trofei. Si possono togliere a mano. Un
  secondo tocco annulla.
- **Percentuale** = trofei presi ÷ trofei totali, platino escluso. Accanto c'è "passo X di Y".
- **Passo 1 del piano:** i progressi si salvano sul dispositivo. iPhone e iPad non si parlano
  ancora.
- **Passo 3 del piano:** i progressi vanno anche su Supabase, così sono uguali su iPhone e iPad.
  - Tabella `progressi` con: utente, gioco, dati (JSON), data di modifica.
  - Regola di accesso: ognuno vede solo le proprie righe.
  - Se due dispositivi modificano lo stesso gioco, vince la modifica più recente.
  - Senza internet si salva sul dispositivo e si sincronizza appena c'è connessione.
- **Accesso con un codice a 6 cifre ricevuto via email, non con un link.** Su iPhone un link
  si aprirebbe in Safari e non nell'app installata sulla Home, che ha una memoria separata.

### 7.4 Regole per scrivere le guide

- Italiano semplice. Un passo dice **un'azione**.
- Mai copiare frasi dalle fonti. Ogni passo indica le sue fonti.
- Niente spoiler: si scrive "Completa il capitolo 5", non cosa succede nella storia.
- Prima di leggere un sito si controllano robots.txt e termini d'uso. Se lo vietano, il sito non
  si usa.
- Quando le fonti non sono d'accordo, si mostrano tutte le versioni, ognuna con la sua fonte.
- I trofei online sono segnalati, con lo stato dei server se è noto.

### 7.5 Strumenti

- **React + TypeScript + Vite**, con `vite-plugin-pwa` per l'installazione e l'uso senza
  internet: la guida resta leggibile anche offline.
- **Navigazione con hash** (`#/gioco/...`), che funziona su GitHub Pages senza configurazioni.
- **CSS semplice, tema scuro**: si gioca spesso con poca luce. Pulsanti da almeno 44 pt.
- **Vitest** per i test della logica (percentuale, passo attuale, ordine dei trofei) e delle
  regole delle guide.
- **GitHub Pages** per la pubblicazione, aggiornata in automatico a ogni modifica.
- **Supabase** (dal passo 3) per l'accesso e i progressi.

## 8. Piano a piccoli passi

Il proprietario prova l'app sul telefono alla fine di ogni passo.

1. **App base con Tomb Raider.** Home con ricerca, pagina del gioco, "Cosa fare ora", passi,
   trofei, fonti e checklist salvata sul dispositivo. Pubblicata su un link da aggiungere alla
   Home.
2. **GTA 6 e "L'ho già iniziato".** Seconda guida, avvisi di disaccordo tra le fonti, la modalità
   "già iniziato" con l'avviso sui mancabili persi.
3. **Supabase.** Accesso con codice via email e progressi uguali su iPhone e iPad.

Dopo la versione 1, ognuno con un suo progetto:

4. Collegamento PSN: elenco dei trofei automatico, poi trofei spuntati da soli.
5. Guide preparate in automatico per qualsiasi gioco, solo dalle fonti che lo permettono.

## 9. Scelte fatte da Claude (da controllare)

- Nomi dei trofei in **inglese**, come nelle fonti, con la descrizione in italiano. Con il
  collegamento PSN (passo 4) potremo avere i nomi italiani ufficiali.
- La percentuale conta i trofei, non i passi.
- Segnare un passo spunta anche i suoi trofei.
- Trofei nascosti coperti finché non li tocchi, per evitare spoiler. Con GTA 6 sono circa 28.
- Niente checklist per i singoli collezionabili: c'è il link alla mappa della fonte.
- Tema scuro.
- In caso di modifiche da due dispositivi vince la più recente.

## 10. Lasciato a chi costruisce

- La struttura delle cartelle e dei componenti, e i dettagli grafici, purché si rispettino gli
  schizzi e le regole sopra.
- La configurazione di GitHub Pages: se serve un'azione del proprietario nelle impostazioni,
  va chiesta.
- Il testo esatto dei messaggi dell'app, purché breve e in italiano.
