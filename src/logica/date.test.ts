import { expect, test } from "vitest";
import { formattaData } from "./date";

test("data in italiano, senza slittamenti di fuso orario", () => {
  expect(formattaData("2026-12-16")).toBe("16 dicembre 2026");
  expect(formattaData("2026-01-01")).toBe("1 gennaio 2026");
});

test("data non valida: restituisce il testo così com'è", () => {
  expect(formattaData("presto")).toBe("presto");
});
