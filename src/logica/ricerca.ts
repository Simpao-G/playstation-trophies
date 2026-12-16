import type { Gioco } from "../data/tipi";

// Minuscole, senza accenti, spazi ripuliti: "  Ràider  É " → "raider e".
export function normalizza(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// Cerca nel titolo e negli alias; con query vuota restituisce tutti. Ordine per titolo.
export function cercaGiochi(giochi: Gioco[], query: string): Gioco[] {
  const q = normalizza(query);
  const trovati = q
    ? giochi.filter((g) => [g.titolo, ...(g.alias ?? [])].some((nome) => normalizza(nome).includes(q)))
    : giochi;
  return [...trovati].sort((a, b) => normalizza(a.titolo).localeCompare(normalizza(b.titolo), "it"));
}
