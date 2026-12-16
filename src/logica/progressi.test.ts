import { describe, expect, test } from "vitest";
import {
  nuoviProgressi, passoAttuale, percentuale, prossimoMancabile,
  segnaPasso, segnaTrofeo, trofeiMancanti,
} from "./progressi";
import { giocoProva } from "../test/giocoProva";

const ora = new Date("2026-12-16T10:00:00Z");
const zero = nuoviProgressi("zero", ora);
const dopoP1 = segnaPasso(giocoProva, zero, "p1", ora);

describe("progressi", () => {
  test("nuovi progressi vuoti con data", () => {
    expect(zero).toEqual({
      modalita: "zero", passiFatti: [], trofeiPresi: [], modificato: "2026-12-16T10:00:00.000Z",
    });
    expect(percentuale(giocoProva, zero)).toBe(0);
  });

  test("segnare un passo spunta anche i suoi trofei", () => {
    expect(dopoP1.passiFatti).toEqual(["p1"]);
    expect(dopoP1.trofeiPresi).toEqual(["t1"]);
    expect(percentuale(giocoProva, dopoP1)).toBe(25);
  });

  test("non modifica i progressi sul posto", () => {
    expect(zero.passiFatti).toEqual([]);
    expect(zero.trofeiPresi).toEqual([]);
  });

  test("un secondo tocco toglie il passo e i suoi trofei", () => {
    const annullato = segnaPasso(giocoProva, dopoP1, "p1", ora);
    expect(annullato.passiFatti).toEqual([]);
    expect(annullato.trofeiPresi).toEqual([]);
  });

  test("togliere un passo lascia i trofei che erano già spuntati a mano", () => {
    const aMano = segnaTrofeo(zero, "t3", ora);
    const conP1 = segnaPasso(giocoProva, aMano, "p1", ora);
    const conP2 = segnaPasso(giocoProva, conP1, "p2", ora); // t3 era già preso
    const annullato = segnaPasso(giocoProva, conP2, "p2", ora);
    expect(annullato.passiFatti).toEqual(["p1"]);
    expect(annullato.trofeiPresi.sort()).toEqual(["t1", "t3"]);
    expect(percentuale(giocoProva, annullato)).toBe(50);
  });

  test("progressi salvati prima di questa versione: togliere il passo toglie i suoi trofei", () => {
    const vecchio = { modalita: "zero" as const, passiFatti: ["p1"], trofeiPresi: ["t1"], modificato: "" };
    const annullato = segnaPasso(giocoProva, vecchio, "p1", ora);
    expect(annullato.trofeiPresi).toEqual([]);
  });

  test("segnaTrofeo spunta e toglie", () => {
    const una = segnaTrofeo(zero, "t4", ora);
    expect(una.trofeiPresi).toEqual(["t4"]);
    expect(segnaTrofeo(una, "t4", ora).trofeiPresi).toEqual([]);
  });

  test("aggiorna la data di modifica", () => {
    const dopo = new Date("2026-12-17T08:00:00Z");
    expect(segnaTrofeo(zero, "t4", dopo).modificato).toBe("2026-12-17T08:00:00.000Z");
    expect(segnaPasso(giocoProva, zero, "p1", dopo).modificato).toBe("2026-12-17T08:00:00.000Z");
  });

  test("passo attuale = primo passo non fatto", () => {
    expect(passoAttuale(giocoProva, zero)?.passo.id).toBe("p1");
    expect(passoAttuale(giocoProva, dopoP1)?.passo.id).toBe("p2");
  });

  test("prossimo mancabile: dopo il passo attuale", () => {
    expect(prossimoMancabile(giocoProva, zero)?.numero).toBe(2);
    expect(prossimoMancabile(giocoProva, dopoP1)).toBeNull();
  });

  test("trofei mancanti in ordine, senza platino", () => {
    expect(trofeiMancanti(giocoProva, dopoP1).map((t) => t.id)).toEqual(["t3", "t2", "t4"]);
  });

  test("ignora id che non esistono più nella guida", () => {
    const vecchi = { ...dopoP1, passiFatti: ["p1", "pX"], trofeiPresi: ["t1", "tX", "tY", "tZ"] };
    expect(percentuale(giocoProva, vecchi)).toBe(25);
    expect(passoAttuale(giocoProva, vecchi)?.passo.id).toBe("p2");
  });

  test("tutti i passi fatti", () => {
    const tutti = ["p1", "p2", "p3", "p4"].reduce((p, id) => segnaPasso(giocoProva, p, id, ora), zero);
    expect(passoAttuale(giocoProva, tutti)).toBeNull();
    expect(prossimoMancabile(giocoProva, tutti)).toBeNull();
    expect(percentuale(giocoProva, tutti)).toBe(100);
    expect(trofeiMancanti(giocoProva, tutti)).toEqual([]);
  });

  test("percentuale arrotondata per difetto", () => {
    const g = structuredClone(giocoProva);
    g.trofei.push({ id: "t5", nome: "Extra", descrizione: "Extra", tipo: "bronzo" });
    expect(percentuale(g, segnaTrofeo(zero, "t1", ora))).toBe(20);
    g.trofei.push({ id: "t6", nome: "Extra 2", descrizione: "Extra", tipo: "bronzo" });
    expect(percentuale(g, segnaTrofeo(zero, "t1", ora))).toBe(16);
  });
});
