import { expect, test } from "vitest";
import { leggiRotta } from "./rotte";

test("rotte", () => {
  expect(leggiRotta("")).toEqual({ nome: "home" });
  expect(leggiRotta("#/")).toEqual({ nome: "home" });
  expect(leggiRotta("#/gioco/tomb-raider")).toEqual({ nome: "gioco", id: "tomb-raider" });
  expect(leggiRotta("#/gioco/")).toEqual({ nome: "home" });
  expect(leggiRotta("#/sconosciuta")).toEqual({ nome: "home" });
  expect(leggiRotta("#/gioco/gta%206")).toEqual({ nome: "gioco", id: "gta 6" });
});
