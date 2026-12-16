import { describe, expect, test } from "vitest";
import { validaGuida } from "./validaGuida";
import { giocoProva } from "../test/giocoProva";
import type { Gioco } from "../data/tipi";

function conModifica(modifica: (g: Gioco) => void): string[] {
  const g = structuredClone(giocoProva);
  modifica(g);
  return validaGuida(g);
}

const passo = (g: Gioco, id: string) => g.fasi.flatMap((f) => f.passi).find((p) => p.id === id)!;
const trofeo = (g: Gioco, id: string) => g.trofei.find((t) => t.id === id)!;

describe("validaGuida", () => {
  test("la guida di prova è valida", () => {
    expect(validaGuida(giocoProva)).toEqual([]);
  });

  test("il nome di un trofeo nascosto non compare nei passi", () => {
    const errori = conModifica((g) => { passo(g, "p2").avviso = "Mancabile (secret ending)."; });
    expect(errori.some((e) => e.includes("p2") && e.includes("t2"))).toBe(true);
  });

  test("il nome di un trofeo nascosto non compare nel disaccordo", () => {
    const errori = conModifica((g) => { passo(g, "p2").disaccordo![0].testo = "Serve per Secret Ending."; });
    expect(errori.some((e) => e.includes("p2") && e.includes("t2"))).toBe(true);
  });

  test("testo oltre 140 caratteri", () => {
    const errori = conModifica((g) => { passo(g, "p1").testo = "a".repeat(141); });
    expect(errori.some((e) => e.includes("p1"))).toBe(true);
  });

  test("140 caratteri esatti va bene", () => {
    const errori = conModifica((g) => { passo(g, "p1").testo = "a".repeat(140); });
    expect(errori).toEqual([]);
  });

  test("dettagli oltre 400 caratteri", () => {
    const errori = conModifica((g) => { passo(g, "p3").dettagli = "a".repeat(401); });
    expect(errori.some((e) => e.includes("p3"))).toBe(true);
  });

  test("avviso oltre 140 caratteri", () => {
    const errori = conModifica((g) => { passo(g, "p2").avviso = "a".repeat(141); });
    expect(errori.some((e) => e.includes("p2"))).toBe(true);
  });

  test("descrizione del trofeo oltre 140 caratteri", () => {
    const errori = conModifica((g) => { trofeo(g, "t1").descrizione = "a".repeat(141); });
    expect(errori.some((e) => e.includes("t1"))).toBe(true);
  });

  test("passo senza fonti", () => {
    const errori = conModifica((g) => { passo(g, "p1").fonti = []; });
    expect(errori.some((e) => e.includes("p1"))).toBe(true);
  });

  test("fonte inesistente", () => {
    const errori = conModifica((g) => { passo(g, "p1").fonti = ["fx"]; });
    expect(errori.some((e) => e.includes("fx"))).toBe(true);
  });

  test("trofeo inesistente in un passo", () => {
    const errori = conModifica((g) => { passo(g, "p1").trofei = ["tx"]; });
    expect(errori.some((e) => e.includes("tx"))).toBe(true);
  });

  test("id duplicato", () => {
    const errori = conModifica((g) => { passo(g, "p2").id = "p1"; });
    expect(errori.some((e) => e.includes("p1"))).toBe(true);
  });

  test("mancabile senza recupero", () => {
    const errori = conModifica((g) => { delete trofeo(g, "t3").recupero; });
    expect(errori.some((e) => e.includes("t3"))).toBe(true);
  });

  test("serve esattamente un platino", () => {
    const errori = conModifica((g) => { trofeo(g, "t1").tipo = "platino"; });
    expect(errori.length).toBeGreaterThan(0);
  });

  test("nessun platino", () => {
    const errori = conModifica((g) => { trofeo(g, "plat").tipo = "oro"; });
    expect(errori.length).toBeGreaterThan(0);
  });

  test("disaccordo con una sola versione", () => {
    const errori = conModifica((g) => {
      passo(g, "p2").disaccordo = [{ testo: "Solo una.", fonte: "f1" }];
    });
    expect(errori.some((e) => e.includes("p2"))).toBe(true);
  });

  test("disaccordo con fonte inesistente", () => {
    const errori = conModifica((g) => { passo(g, "p2").disaccordo![0].fonte = "fx"; });
    expect(errori.some((e) => e.includes("fx"))).toBe(true);
  });
});
