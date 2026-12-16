import { expect, test } from "vitest";
import { cercaGiochi, normalizza } from "./ricerca";
import { giocoProva } from "../test/giocoProva";

const altro = { ...structuredClone(giocoProva), id: "altro", titolo: "Àltro Titolo", alias: [] };
const lista = [giocoProva, altro];

test("normalizza: minuscole, senza accenti, spazi ripuliti", () => {
  expect(normalizza("  Ràider  É ")).toBe("raider e");
});

test("query vuota: tutti i giochi in ordine di titolo", () => {
  expect(cercaGiochi(lista, "").map((g) => g.id)).toEqual(["altro", "gioco-prova"]);
  expect(cercaGiochi(lista, "   ").length).toBe(2);
});

test("ignora maiuscole e accenti", () => {
  expect(cercaGiochi(lista, "PROVA").map((g) => g.id)).toEqual(["gioco-prova"]);
  expect(cercaGiochi(lista, "altro").map((g) => g.id)).toEqual(["altro"]);
});

test("cerca anche negli alias", () => {
  expect(cercaGiochi(lista, "gdp").map((g) => g.id)).toEqual(["gioco-prova"]);
});

test("nessun risultato", () => {
  expect(cercaGiochi(lista, "zelda")).toEqual([]);
});
