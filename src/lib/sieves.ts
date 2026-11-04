export type Stage = "coarse" | "fine";

export interface Sieve {
  /** Designação da peneira (polegadas ou número ASTM). */
  label: string;
  /** Abertura nominal em milímetros. */
  mm: number;
  /** Peneiramento grosso usa a massa total; o fino usa a porção passante na nº 10. */
  stage: Stage;
}

/**
 * Série de peneiras do modelo de granulometria por peneiramento.
 * Aberturas nominais (ABNT NBR ISO 3310-1 / ASTM E11).
 */
export const SIEVES: readonly Sieve[] = [
  { label: "3 ½″", mm: 88.9, stage: "coarse" },
  { label: "3″", mm: 76.2, stage: "coarse" },
  { label: "2 ½″", mm: 63.5, stage: "coarse" },
  { label: "2″", mm: 50.8, stage: "coarse" },
  { label: "1 ½″", mm: 38.1, stage: "coarse" },
  { label: "1″", mm: 25.4, stage: "coarse" },
  { label: "¾″", mm: 19.1, stage: "coarse" },
  { label: "½″", mm: 12.7, stage: "coarse" },
  { label: "⅜″", mm: 9.5, stage: "coarse" },
  { label: "Nº 4", mm: 4.76, stage: "coarse" },
  { label: "Nº 10", mm: 2.0, stage: "coarse" },
  { label: "Nº 40", mm: 0.42, stage: "fine" },
  { label: "Nº 100", mm: 0.15, stage: "fine" },
  { label: "Nº 200", mm: 0.075, stage: "fine" },
];

export const N10 = SIEVES.findIndex((s) => s.label === "Nº 10");
export const N40 = SIEVES.findIndex((s) => s.label === "Nº 40");
export const N100 = SIEVES.findIndex((s) => s.label === "Nº 100");
export const N200 = SIEVES.findIndex((s) => s.label === "Nº 200");

/** Limite de finos (passante na nº 200) usado pelo critério do laboratório. */
export const FINES_LIMIT = 12;
