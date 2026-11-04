import { describe, expect, it } from "vitest";
import { analyze, diameterAt, screen, type RawInput } from "./granulometry";
import { buildReport } from "./report";
import { SIEVES } from "./sieves";

const example: RawInput = {
  total: "2000",
  partial: "120",
  retained: ["0", "0", "0", "0", "0", "0", "0", "0", "0", "40", "80", "33,2", "52,3", "29,4"],
};

function ok(input: RawInput) {
  const r = analyze(input);
  if (!r.ok) throw new Error(r.errors.map((e) => e.message).join(" | "));
  return r.analysis;
}
function errors(input: RawInput) {
  const r = analyze(input);
  if (r.ok) throw new Error("esperava erro");
  return r.errors;
}

describe("analyze", () => {
  it("reproduz os passantes da versão anterior para o exemplo", () => {
    const a = ok(example);
    // Valores da versão 1 (engine.js), sem arredondamento.
    expect(a.passing.slice(0, 9)).toEqual(Array(9).fill(100));
    expect(a.passing[9]).toBeCloseTo(98, 10);
    expect(a.passing[10]).toBeCloseTo(94, 10);
    expect(a.passing[11]).toBeCloseTo((94 * (120 - 33.2)) / 120, 10);
    expect(a.passing[12]).toBeCloseTo((94 * (120 - 85.5)) / 120, 10);
    expect(a.fines).toBeCloseTo((94 * (120 - 114.9)) / 120, 10);
  });

  it("a composição soma 100%", () => {
    const a = ok(example);
    expect(a.fractions.reduce((s, f) => s + f.value, 0)).toBeCloseTo(100, 10);
  });

  it("aceita separador de milhar", () => {
    const a = ok({ ...example, total: "2.000", retained: example.retained.map((v) => v) });
    expect(a.total).toBe(2000);
  });

  it("aponta a peneira vazia pelo nome", () => {
    const r = [...example.retained];
    r[3] = "";
    const e = errors({ ...example, retained: r });
    expect(e[0].field).toBe("sieve-3");
    expect(e[0].message).toContain("2″");
  });

  it("explica quando o grosso supera a amostra total", () => {
    const r = [...example.retained];
    r[9] = "1990";
    const e = errors({ ...example, retained: r });
    expect(e[0].message).toMatch(/supera a amostra total/);
    expect(e[0].field).toBe("sieve-10");
  });

  it("explica quando o fino supera a porção fina", () => {
    const r = [...example.retained];
    r[13] = "90";
    const e = errors({ ...example, retained: r });
    expect(e[0].message).toMatch(/supera a porção fina/);
    expect(e[0].field).toBe("sieve-13");
  });

  it("explica quando a porção fina supera o passante na nº 10", () => {
    const e = errors({ ...example, partial: "1900" });
    expect(e[0].field).toBe("partial");
    expect(e[0].message).toContain("1.880 g");
  });

  it("aceita amostra toda retida até a nº 10 com porção fina zero", () => {
    const r = Array(14).fill("0");
    r[0] = "500";
    const a = ok({ total: "500", partial: "0", retained: r });
    expect(a.passing.every((p) => p === 0)).toBe(true);
    expect(a.fractions[0].value).toBe(100);
  });

  it("passante nunca aumenta quando a abertura diminui", () => {
    const a = ok(example);
    a.passing.forEach((p, i) => i && expect(p).toBeLessThanOrEqual(a.passing[i - 1]));
  });
});

describe("diâmetros", () => {
  it("interpola em escala log", () => {
    const a = ok(example);
    const d60 = diameterAt(a.passing, 60)!;
    expect(d60).toBeGreaterThan(0.15);
    expect(d60).toBeLessThan(0.42);
    // D10 cai abaixo de 0,075 mm (passante na nº 200 < 10%)? Aqui finos ≈ 4%, então existe.
    expect(a.diameters.d10).not.toBeNull();
    expect(a.diameters.cu).toBeGreaterThan(1);
  });
  it("retorna null fora da faixa ensaiada", () => {
    const p = SIEVES.map(() => 50);
    expect(diameterAt(p, 10)).toBeNull();
  });
});

describe("screen", () => {
  it("acima de 12% vai para compactação, independente da coesão", () => {
    expect(screen(12.01, "no").title).toMatch(/compactação/);
  });
  it("até 12% e não coesivo é candidato a índices de vazios", () => {
    expect(screen(12, "no").tone).toBe("green");
  });
  it("coesão informada ou não confirmada não libera índices de vazios", () => {
    expect(screen(5, "yes").tone).toBe("amber");
    expect(screen(5, "unknown").tone).toBe("amber");
  });
});

describe("relatório", () => {
  it("usa números em pt-BR e não cita marca", () => {
    const a = ok(example);
    const t = buildReport(a, "no", screen(a.fines, "no"), new Date(2026, 10, 4, 10, 0));
    expect(t).toContain("Nº 200 (0,075 mm)");
    expect(t).toContain("2 ½″ (63,5 mm)");
    expect(t).not.toMatch(/0\.075/);
    expect(t).not.toMatch(/tecnol/i);
  });
});
