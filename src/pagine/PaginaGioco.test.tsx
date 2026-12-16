import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, test } from "vitest";
import { PaginaGioco } from "./PaginaGioco";
import { giocoProva } from "../test/giocoProva";
import type { ProgressiGioco } from "../logica/progressi";

function Prova({ iniziali }: { iniziali?: ProgressiGioco }) {
  const [p, setP] = useState<ProgressiGioco | undefined>(iniziali);
  return <PaginaGioco gioco={giocoProva} progressi={p} onCambia={setP} />;
}

const scheda = () => within(screen.getByRole("region", { name: "Cosa fare ora" }));

test("prima volta: riepilogo e scelta di partenza", () => {
  render(<Prova />);
  expect(screen.getByText("Platino in 1 partita: SÌ")).toBeInTheDocument();
  expect(screen.getByText("Ore: ~10-12 · Difficoltà: 2/10")).toBeInTheDocument();
  expect(screen.getByText(/Mancabili: 1 · Online: 1/)).toBeInTheDocument();
  expect(screen.getByText("Guida aggiornata il 16 dicembre 2026")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "L'ho già iniziato" })).toBeDisabled();
  expect(screen.queryByRole("region", { name: "Cosa fare ora" })).toBeNull();
});

test("riepilogo quando servono più partite", () => {
  const g = structuredClone(giocoProva);
  g.riepilogo.partiteNecessarie = 2;
  render(<PaginaGioco gioco={g} progressi={undefined} onCambia={() => {}} />);
  expect(screen.getByText("Platino in 1 partita: NO (servono 2 partite)")).toBeInTheDocument();
});

test("percorso completo: fatto, annulla, nascosti, fine", async () => {
  const user = userEvent.setup();
  render(<Prova />);
  await user.click(screen.getByRole("button", { name: "Inizio da zero" }));

  // cosa fare ora
  expect(scheda().getByText("Fase 1 · Passo 1 di 4")).toBeInTheDocument();
  expect(scheda().getByText("Completa il capitolo 1.")).toBeInTheDocument();
  expect(screen.getByText("Prossimo mancabile: passo 2")).toBeInTheDocument();
  expect(screen.getByText("0%")).toBeInTheDocument();

  await user.click(scheda().getByRole("button", { name: "✓ Fatto" }));
  expect(scheda().getByText("Nel capitolo 2 raccogli il diario.")).toBeInTheDocument();
  expect(scheda().getByText("Mancabile: diario prima del boss.")).toBeInTheDocument();
  expect(scheda().getByText("⚠ Le fonti non sono d'accordo")).toBeInTheDocument();
  expect(scheda().getByText("Il diario è a destra.")).toBeInTheDocument();
  expect(screen.getByText("25%")).toBeInTheDocument();

  // doppio tocco accidentale: Annulla riporta al passo precedente
  await user.click(scheda().getByRole("button", { name: "✓ Fatto" }));
  expect(scheda().getByText("Finisci la storia.")).toBeInTheDocument();
  await user.click(scheda().getByRole("button", { name: "↩ Annulla" }));
  expect(scheda().getByText("Nel capitolo 2 raccogli il diario.")).toBeInTheDocument();
  expect(screen.getByText("25%")).toBeInTheDocument();
  expect(scheda().queryByRole("button", { name: "↩ Annulla" })).toBeNull();

  // trofeo nascosto coperto anche in "Cosa fare ora"
  await user.click(scheda().getByRole("button", { name: "✓ Fatto" }));
  expect(screen.queryByText("Secret Ending")).toBeNull();
  expect(scheda().getByText("Trofeo nascosto")).toBeInTheDocument();
  await user.click(scheda().getByRole("button", { name: /più info/ }));
  expect(scheda().getByText("Circa 8 ore.")).toBeInTheDocument();
  await user.click(scheda().getByRole("button", { name: /Trofeo nascosto/ }));
  expect(scheda().getByText("Secret Ending")).toBeInTheDocument();

  // tutti i passi fatti
  await user.click(scheda().getByRole("button", { name: "✓ Fatto" }));
  await user.click(scheda().getByRole("button", { name: "✓ Fatto" }));
  expect(scheda().getByText("Passi finiti")).toBeInTheDocument();
  expect(screen.getByText("100%")).toBeInTheDocument();
  expect(screen.queryByText(/Prossimo mancabile/)).toBeNull();
});

test("Annulla non cancella i trofei spuntati a mano", async () => {
  const user = userEvent.setup();
  render(<Prova iniziali={{ modalita: "zero", passiFatti: [], trofeiPresi: ["t3"], modificato: "" }} />);
  expect(screen.getByText("25%")).toBeInTheDocument();
  await user.click(scheda().getByRole("button", { name: "✓ Fatto" })); // p1 → t1
  expect(screen.getByText("50%")).toBeInTheDocument();
  await user.click(scheda().getByRole("button", { name: "✓ Fatto" })); // p2 per sbaglio
  await user.click(scheda().getByRole("button", { name: "↩ Annulla" }));
  expect(scheda().getByText("Nel capitolo 2 raccogli il diario.")).toBeInTheDocument();
  expect(screen.getByText("50%")).toBeInTheDocument();
});

test("passi finiti con trofei ancora mancanti", async () => {
  const user = userEvent.setup();
  const iniziali: ProgressiGioco = {
    modalita: "zero", passiFatti: ["p1", "p2", "p3", "p4"], trofeiPresi: ["t1"], modificato: "",
  };
  render(<Prova iniziali={iniziali} />);
  expect(scheda().getByText("Passi finiti")).toBeInTheDocument();
  expect(scheda().getByText("Missable")).toBeInTheDocument();
  expect(scheda().getByText("Trofeo nascosto")).toBeInTheDocument();
  await user.click(screen.getByRole("tab", { name: "Trofei" }));
  expect(screen.queryByText("Secret Ending")).toBeNull();
});

test("scheda Passi: spuntare a mano", async () => {
  const user = userEvent.setup();
  render(<Prova iniziali={{ modalita: "zero", passiFatti: [], trofeiPresi: [], modificato: "" }} />);
  expect(screen.getByRole("tab", { name: "Passi" })).toHaveAttribute("aria-selected", "true");
  await user.click(screen.getByRole("checkbox", { name: /Completa il capitolo 1\./ }));
  expect(scheda().getByText("Nel capitolo 2 raccogli il diario.")).toBeInTheDocument();
  expect(screen.getByText("25%")).toBeInTheDocument();
  // un passo segnato dalla lista non mostra "Annulla" nella scheda
  expect(scheda().queryByRole("button", { name: "↩ Annulla" })).toBeNull();
});

test("scheda Trofei: spunta e filtro solo mancanti", async () => {
  const user = userEvent.setup();
  render(<Prova iniziali={{ modalita: "zero", passiFatti: [], trofeiPresi: [], modificato: "" }} />);
  await user.click(screen.getByRole("tab", { name: "Trofei" }));
  const elenco = within(screen.getByRole("list", { name: "Trofei" }));
  expect(elenco.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
    expect.stringContaining("First"),
    expect.stringContaining("Missable"),
    expect.stringContaining("Trofeo nascosto"),
    expect.stringContaining("Online Win"),
    expect.stringContaining("Platinum"),
  ]);
  expect(elenco.getByText("Mancabile")).toBeInTheDocument();
  expect(elenco.getByText("Online")).toBeInTheDocument();
  await user.click(elenco.getByRole("checkbox", { name: "Preso: First" }));
  expect(screen.getByText("25%")).toBeInTheDocument();
  await user.click(screen.getByRole("checkbox", { name: "solo mancanti" }));
  const filtrato = within(screen.getByRole("list", { name: "Trofei" }));
  expect(filtrato.queryByText("First")).toBeNull();
  expect(filtrato.getByText("Missable")).toBeInTheDocument();
});

test("ogni spunta dei trofei dice quale trofeo è, senza svelare i nascosti", async () => {
  const user = userEvent.setup();
  render(<Prova iniziali={{ modalita: "zero", passiFatti: [], trofeiPresi: [], modificato: "" }} />);
  await user.click(screen.getByRole("tab", { name: "Trofei" }));
  const elenco = within(screen.getByRole("list", { name: "Trofei" }));
  expect(elenco.getByRole("checkbox", { name: "Preso: Missable" })).toBeInTheDocument();
  expect(elenco.getByRole("checkbox", { name: "Preso: trofeo nascosto" })).toBeInTheDocument();
  expect(elenco.queryByRole("checkbox", { name: /Secret Ending/ })).toBeNull();
});

test("scheda Fonti: link, date e disaccordi", async () => {
  const user = userEvent.setup();
  render(<Prova iniziali={{ modalita: "zero", passiFatti: [], trofeiPresi: [], modificato: "" }} />);
  await user.click(screen.getByRole("tab", { name: "Fonti" }));
  const fonti = within(screen.getByRole("list", { name: "Fonti" }));
  const link = fonti.getByRole("link", { name: /Fonte Uno/ });
  expect(link).toHaveAttribute("href", "https://esempio.it/1");
  expect(link).toHaveAttribute("target", "_blank");
  expect(link.getAttribute("rel")).toContain("noopener");
  expect(fonti.getAllByText("consultata il 16 dicembre 2026").length).toBe(2);
  expect(screen.getByText(/Passo 2: Nel capitolo 2 raccogli il diario\./)).toBeInTheDocument();
});
