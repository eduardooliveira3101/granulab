import { FINES_LIMIT, N10, N40, N100, N200, SIEVES } from "./sieves";
import { num, parseDecimal } from "./format";

/** Tolerância de pesagem (g) para somas e comparações de massa. */
export const MASS_TOLERANCE = 0.01;

export type Cohesion = "no" | "yes" | "unknown";

export interface RawInput {
  total: string;
  partial: string;
  retained: string[];
}

export type FieldKey = "total" | "partial" | `sieve-${number}`;

export interface FieldError {
  /** Campo a destacar; ausente quando o erro é do conjunto. */
  field?: FieldKey;
  message: string;
}

export interface Fraction {
  name: string;
  range: string;
  value: number;
}

export interface Diameters {
  d10: number | null;
  d30: number | null;
  d60: number | null;
  /** Coeficiente de uniformidade D60/D10. */
  cu: number | null;
  /** Coeficiente de curvatura D30² / (D10 · D60). */
  cc: number | null;
}

export interface Analysis {
  total: number;
  partial: number;
  retained: number[];
  /** Percentual passante em cada peneira, sem arredondamento. */
  passing: number[];
  fines: number;
  fractions: Fraction[];
  diameters: Diameters;
}

export type AnalysisResult =
  | { ok: true; analysis: Analysis }
  | { ok: false; errors: FieldError[] };

const g = (v: number) => `${num(v)} g`;

/** Lê e valida as massas digitadas e calcula a curva granulométrica. */
export function analyze(input: RawInput): AnalysisResult {
  const errors: FieldError[] = [];
  const total = parseDecimal(input.total);
  const partial = parseDecimal(input.partial);
  const retained = SIEVES.map((_, i) => parseDecimal(input.retained[i] ?? ""));

  if (!Number.isFinite(total) || total <= 0)
    errors.push({ field: "total", message: "Informe a massa seca total da amostra, maior que zero." });
  if (!Number.isFinite(partial) || partial < 0)
    errors.push({ field: "partial", message: "Informe a massa seca da porção fina (passante na nº 10)." });

  retained.forEach((m, i) => {
    const field: FieldKey = `sieve-${i}`;
    const name = SIEVES[i].label;
    if (Number.isNaN(m))
      errors.push({
        field,
        message: `Preencha o retido na peneira ${name}. Use 0 se nada ficou retido.`,
      });
    else if (m < 0) errors.push({ field, message: `O retido na peneira ${name} não pode ser negativo.` });
  });
  if (errors.length) return { ok: false, errors };

  // Peneiramento grosso: base é a massa total.
  let coarseSum = 0;
  for (let i = 0; i <= N10; i++) {
    coarseSum += retained[i];
    if (coarseSum > total + MASS_TOLERANCE)
      return fail(
        `sieve-${i}`,
        `A soma dos retidos até a peneira ${SIEVES[i].label} (${g(coarseSum)}) supera a amostra total (${g(total)}). Confira as massas do peneiramento grosso.`,
      );
  }
  const passingN10Mass = total - coarseSum;

  if (partial > passingN10Mass + MASS_TOLERANCE)
    return fail(
      "partial",
      `A porção fina (${g(partial)}) não pode superar a massa que passou na nº 10 (${g(Math.max(passingN10Mass, 0))}).`,
    );
  if (partial <= 0 && passingN10Mass > MASS_TOLERANCE)
    return fail(
      "partial",
      `Passaram ${g(passingN10Mass)} na nº 10. Informe a massa da porção fina ensaiada, maior que zero.`,
    );

  // Peneiramento fino: base é a porção fina, corrigida pelo passante na nº 10.
  let fineSum = 0;
  for (let i = N10 + 1; i < SIEVES.length; i++) {
    fineSum += retained[i];
    if (fineSum > partial + MASS_TOLERANCE)
      return fail(
        `sieve-${i}`,
        partial > 0
          ? `A soma dos retidos no peneiramento fino até a ${SIEVES[i].label} (${g(fineSum)}) supera a porção fina (${g(partial)}).`
          : `Nada passou na nº 10, então os retidos do peneiramento fino devem ser zero.`,
      );
  }

  const passing: number[] = [];
  let acc = 0;
  for (let i = 0; i <= N10; i++) {
    acc += retained[i];
    passing.push(clampPct((100 * (total - acc)) / total));
  }
  const baseN10 = passing[N10];
  acc = 0;
  for (let i = N10 + 1; i < SIEVES.length; i++) {
    acc += retained[i];
    passing.push(partial > 0 ? clampPct((baseN10 * (partial - acc)) / partial) : 0);
  }

  return {
    ok: true,
    analysis: {
      total,
      partial,
      retained,
      passing,
      fines: passing[N200],
      fractions: composition(passing),
      diameters: diameters(passing),
    },
  };
}

function fail(field: FieldKey, message: string): AnalysisResult {
  return { ok: false, errors: [{ field, message }] };
}

/** Remove resíduos de ponto flutuante fora de 0–100. */
function clampPct(v: number) {
  if (v < 0 && v > -1e-6) return 0;
  if (v > 100 && v < 100 + 1e-6) return 100;
  return Math.min(100, Math.max(0, v));
}

/** Frações conforme as peneiras do modelo: o peneiramento não separa silte de argila. */
export function composition(p: number[]): Fraction[] {
  return [
    { name: "Pedregulho", range: "> 2 mm", value: 100 - p[N10] },
    { name: "Areia grossa", range: "2 a 0,42 mm", value: p[N10] - p[N40] },
    { name: "Areia média", range: "0,42 a 0,15 mm", value: p[N40] - p[N100] },
    { name: "Areia fina", range: "0,15 a 0,075 mm", value: p[N100] - p[N200] },
    { name: "Silte + argila", range: "< 0,075 mm", value: p[N200] },
  ];
}

/**
 * Diâmetro em que passa `target`% do material, por interpolação
 * linear em escala logarítmica entre as peneiras vizinhas.
 * Retorna null quando o ponto cai fora da faixa ensaiada.
 */
export function diameterAt(p: number[], target: number): number | null {
  for (let i = 0; i < SIEVES.length - 1; i++) {
    const [upper, lower] = [p[i], p[i + 1]];
    if (upper >= target && lower <= target && upper > lower) {
      const [dU, dL] = [Math.log10(SIEVES[i].mm), Math.log10(SIEVES[i + 1].mm)];
      return 10 ** (dL + ((target - lower) / (upper - lower)) * (dU - dL));
    }
  }
  return null;
}

export function diameters(p: number[]): Diameters {
  const d10 = diameterAt(p, 10);
  const d30 = diameterAt(p, 30);
  const d60 = diameterAt(p, 60);
  return {
    d10,
    d30,
    d60,
    cu: d10 && d60 ? d60 / d10 : null,
    cc: d10 && d30 && d60 ? (d30 * d30) / (d10 * d60) : null,
  };
}

export type ScreeningTone = "green" | "amber";

export interface Screening {
  tone: ScreeningTone;
  title: string;
  detail: string;
}

/**
 * Triagem preliminar do próximo ensaio pelo critério do laboratório:
 * finos ≤ 12% e material não coesivo → candidato a índices de vazios máximo e mínimo.
 */
export function screen(fines: number, cohesion: Cohesion): Screening {
  if (fines > FINES_LIMIT)
    return {
      tone: "amber",
      title: "Encaminhar para avaliação da compactação",
      detail: `O passante na nº 200 supera o limite de ${FINES_LIMIT}% usado nesta triagem para índices de vazios. Confirme a norma do ensaio e a especificação da obra com o responsável técnico.`,
    };
  if (cohesion === "yes")
    return {
      tone: "amber",
      title: "Avaliar compactação",
      detail:
        "Os finos estão dentro do limite, mas foi informado comportamento coesivo. Índices de vazios máximo e mínimo se aplicam a solos não coesivos. Confirme o ensaio aplicável com o responsável técnico.",
    };
  if (cohesion === "unknown")
    return {
      tone: "amber",
      title: "Confirmar o comportamento do solo",
      detail: `Os finos estão dentro do limite de ${FINES_LIMIT}%, mas a granulometria não confirma ausência de coesão. Verifique a caracterização antes de escolher entre índices de vazios e compactação.`,
    };
  return {
    tone: "green",
    title: "Candidato a índices de vazios máximo e mínimo",
    detail: `Passante na nº 200 de até ${FINES_LIMIT}% e material não coesivo confirmado. Verifique ainda a dimensão máxima, o método, o molde, o equipamento e a especificação da obra. Esta triagem não libera a execução.`,
  };
}

export const COHESION_LABEL: Record<Cohesion, string> = {
  no: "Não coesivo (confirmado)",
  yes: "Coesivo",
  unknown: "Não confirmado",
};
