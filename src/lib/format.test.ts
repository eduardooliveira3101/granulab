import { describe, expect, it } from "vitest";
import { num, parseDecimal, pct } from "./format";

describe("parseDecimal", () => {
  it.each([
    ["0", 0],
    ["12", 12],
    ["12,5", 12.5],
    ["12.5", 12.5],
    ["1.234,5", 1234.5],
    ["1,234.5", 1234.5],
    ["1 234,5", 1234.5],
    ["2.000.000", 2000000],
    ["2.000", 2000],
    ["0.075", 0.075],
    ["12.50", 12.5],
    ["1234.567", 1234.567],
    ["1,234,567", 1234567],
    [" 33,20 ", 33.2],
    [",5", 0.5],
  ])("%s → %d", (raw, expected) => expect(parseDecimal(raw)).toBe(expected));

  it.each(["", "  ", "abc", "1,2,3", "1.2.3", "1,5,0.2", "1.5.0,2,3", "12g"])(
    "%s é inválido",
    (raw) => expect(parseDecimal(raw)).toBeNaN(),
  );
});

describe("formatação", () => {
  it("usa vírgula decimal e ponto de milhar", () => {
    expect(pct(3.9916)).toBe("3,99");
    expect(num(2000)).toBe("2.000");
    expect(num(0.075)).toBe("0,075");
  });
});
