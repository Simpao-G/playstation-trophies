// "2026-12-16" → "16 dicembre 2026". Letta come data locale, così il fuso orario non la sposta.
export function formattaData(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  const data = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return data.toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
}
