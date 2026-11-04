import { SIEVES, FINES_LIMIT } from "./sieves";
import { num, pct } from "./format";
import { COHESION_LABEL, type Analysis, type Cohesion, type Screening } from "./granulometry";

const fmtD = (d: number | null) => (d === null ? "não determinável" : `${num(round(d, 3))} mm`);
const fmtC = (c: number | null) => (c === null ? "não determinável" : num(round(c, 2)));
const round = (v: number, n: number) => Math.round(v * 10 ** n) / 10 ** n;

/** Resumo em texto puro, com números em pt-BR. */
export function buildReport(a: Analysis, cohesion: Cohesion, s: Screening, date = new Date()): string {
  const when = date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
  const lines = [
    "GRANULAB — TRIAGEM GRANULOMÉTRICA",
    `Gerado em ${when}`,
    "",
    s.title.toUpperCase(),
    s.detail,
    "",
    `Comportamento do solo: ${COHESION_LABEL[cohesion]}`,
    `Passante na nº 200: ${pct(a.fines)}% (limite da triagem: ${FINES_LIMIT}%)`,
    "",
    "MASSAS SECAS",
    `Amostra total: ${num(a.total)} g`,
    `Porção fina (passante na nº 10): ${num(a.partial)} g`,
    "",
    "COMPOSIÇÃO GRANULOMÉTRICA",
    ...a.fractions.map((f) => `${f.name} (${f.range}): ${pct(f.value)}%`),
    "",
    "DIÂMETROS CARACTERÍSTICOS",
    `D10: ${fmtD(a.diameters.d10)} · D30: ${fmtD(a.diameters.d30)} · D60: ${fmtD(a.diameters.d60)}`,
    `Cu: ${fmtC(a.diameters.cu)} · Cc: ${fmtC(a.diameters.cc)}`,
    "",
    "RETIDOS PARCIAIS E PASSANTES",
    ...SIEVES.map(
      (s, i) => `${s.label} (${num(s.mm)} mm): ${num(a.retained[i])} g retidos; ${pct(a.passing[i])}% passante`,
    ),
    "",
    "Triagem preliminar. Não aprova ensaio nem substitui laudo: confira as demais condições do método e a especificação da obra.",
  ];
  return lines.join("\n");
}
