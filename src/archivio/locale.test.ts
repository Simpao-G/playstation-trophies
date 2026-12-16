import { afterEach, expect, test, vi } from "vitest";
import { CHIAVE, caricaProgressi, salvaProgressi } from "./locale";
import { nuoviProgressi } from "../logica/progressi";

afterEach(() => vi.restoreAllMocks());

test("salva e ricarica", () => {
  salvaProgressi({ x: nuoviProgressi("zero") });
  expect(caricaProgressi().x.modalita).toBe("zero");
});

test("niente salvato: progressi vuoti", () => {
  expect(caricaProgressi()).toEqual({});
});

test("JSON rotto o non oggetto: progressi vuoti", () => {
  localStorage.setItem(CHIAVE, "{rotto");
  expect(caricaProgressi()).toEqual({});
  localStorage.setItem(CHIAVE, "42");
  expect(caricaProgressi()).toEqual({});
  localStorage.setItem(CHIAVE, "null");
  expect(caricaProgressi()).toEqual({});
  localStorage.setItem(CHIAVE, "[1,2]");
  expect(caricaProgressi()).toEqual({});
});

test("memoria piena o non disponibile: nessun errore", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("quota"); });
  expect(() => salvaProgressi({})).not.toThrow();
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("vietato"); });
  expect(caricaProgressi()).toEqual({});
});
