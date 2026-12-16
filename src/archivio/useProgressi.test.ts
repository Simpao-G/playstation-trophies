import { act, renderHook } from "@testing-library/react";
import { expect, test } from "vitest";
import { useProgressi } from "./useProgressi";
import { caricaProgressi, salvaProgressi } from "./locale";
import { nuoviProgressi } from "../logica/progressi";

test("parte dai progressi salvati", () => {
  salvaProgressi({ a: nuoviProgressi("zero") });
  const { result } = renderHook(() => useProgressi());
  expect(Object.keys(result.current.progressi)).toEqual(["a"]);
});

test("aggiorna cambia lo stato e salva sul dispositivo", () => {
  const { result } = renderHook(() => useProgressi());
  act(() => result.current.aggiorna("b", nuoviProgressi("iniziato")));
  expect(result.current.progressi.b.modalita).toBe("iniziato");
  expect(caricaProgressi().b.modalita).toBe("iniziato");
});
