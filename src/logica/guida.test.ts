import { expect, test } from "vitest";
import { conteggi, passiInOrdine, trofeiInOrdine } from "./guida";
import { giocoProva } from "../test/giocoProva";

test("trofei in ordine consigliato: ordine dei passi, poi quelli senza passo", () => {
  expect(trofeiInOrdine(giocoProva).map((t) => t.id)).toEqual(["t1", "t3", "t2", "t4", "plat"]);
});

test("conteggi di mancabili, online e trofei", () => {
  expect(conteggi(giocoProva)).toEqual({ mancabili: 1, online: 1, trofei: 5 });
});

test("passi numerati su tutte le fasi", () => {
  const passi = passiInOrdine(giocoProva);
  expect(passi.map((x) => x.numero)).toEqual([1, 2, 3, 4]);
  expect(passi[3].fase.id).toBe("fase2");
  expect(passi[0].passo.id).toBe("p1");
});
