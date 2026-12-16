import { expect, test } from "vitest";
import { elencoGiochi } from "./giochi";
import { validaGuida } from "../logica/validaGuida";

test("ci sono le guide attese", () => {
  expect(elencoGiochi.map((g) => g.id)).toContain("tomb-raider-definitive-edition");
});

test.each(elencoGiochi.map((g) => [g.id, g] as const))("guida %s valida", (_id, g) => {
  expect(validaGuida(g)).toEqual([]);
});
