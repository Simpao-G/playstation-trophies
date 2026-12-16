import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { Home } from "./Home";
import { giocoProva } from "../test/giocoProva";
import { nuoviProgressi, segnaPasso } from "../logica/progressi";

test("mostra ricerca e giochi con il link alla pagina", () => {
  render(<Home giochi={[giocoProva]} progressi={{}} />);
  expect(screen.getByPlaceholderText("Cerca un gioco…")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Gioco di Prova/ })).toHaveAttribute("href", "#/gioco/gioco-prova");
  expect(screen.queryByText("In corso")).toBeNull();
});

test("ricerca senza risultati", async () => {
  const user = userEvent.setup();
  render(<Home giochi={[giocoProva]} progressi={{}} />);
  await user.type(screen.getByPlaceholderText("Cerca un gioco…"), "zelda");
  expect(screen.getByText("Guida non ancora disponibile")).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /Gioco di Prova/ })).toBeNull();
});

test("ricerca con risultati nasconde 'In corso'", async () => {
  const user = userEvent.setup();
  const progressi = { "gioco-prova": segnaPasso(giocoProva, nuoviProgressi("zero"), "p1") };
  render(<Home giochi={[giocoProva]} progressi={progressi} />);
  await user.type(screen.getByPlaceholderText("Cerca un gioco…"), "gdp");
  expect(screen.queryByText("In corso")).toBeNull();
  expect(screen.getByRole("link", { name: /Gioco di Prova/ })).toBeInTheDocument();
});

test("con dei progressi il gioco appare in 'In corso' con la percentuale", () => {
  const progressi = { "gioco-prova": segnaPasso(giocoProva, nuoviProgressi("zero"), "p1") };
  render(<Home giochi={[giocoProva]} progressi={progressi} />);
  expect(screen.getByText("In corso")).toBeInTheDocument();
  expect(screen.getByText("25%")).toBeInTheDocument();
});

test("ignora progressi di giochi che non esistono più", () => {
  const progressi = { "gioco-sparito": nuoviProgressi("zero") };
  render(<Home giochi={[giocoProva]} progressi={progressi} />);
  expect(screen.queryByText("In corso")).toBeNull();
});
