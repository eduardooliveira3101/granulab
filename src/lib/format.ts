const percentFormat = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const numberFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 });

/** Percentual com duas casas, sem o símbolo: 3,99 */
export const pct = (v: number) => percentFormat.format(v);

/** Número em pt-BR com até três casas: 0,075 · 2.000 */
export const num = (v: number) => numberFormat.format(v);

/**
 * Converte o que o usuário digitou em número.
 *
 * Aceita vírgula ou ponto como separador decimal e separador de milhar:
 *   "1234,5" · "1.234,5" · "1,234.5" · "1234.5" · "1 234,5" · "2.000.000"
 * Com só pontos, segue o padrão brasileiro: "2.000" e "1.234.567" são milhar;
 * um ponto que não forma grupo de três dígitos é decimal ("12.5", "0.075").
 * Retorna NaN para texto vazio ou inválido.
 */
export function parseDecimal(raw: string): number {
  let s = raw.trim().replace(/[\s\u00a0]/g, "");
  if (s === "") return NaN;
  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  if (lastComma >= 0 && lastDot >= 0) {
    // O último separador é o decimal; o outro é de milhar, em grupos de três.
    const decimal = lastComma > lastDot ? "," : ".";
    const thousands = decimal === "," ? "." : ",";
    if (s.indexOf(decimal) !== s.lastIndexOf(decimal)) return NaN;
    const [intPart] = s.split(decimal);
    if (!intPart.split(thousands).slice(1).every((p) => p.length === 3)) return NaN;
    s = s.split(thousands).join("").replace(decimal, ".");
  } else if (lastComma >= 0) {
    const parts = s.split(",");
    if (parts.length > 2) {
      // "1,234,567" → milhar
      if (!parts.slice(1).every((p) => p.length === 3)) return NaN;
      s = parts.join("");
    } else s = s.replace(",", ".");
  } else if (lastDot >= 0) {
    const parts = s.split(".");
    const groupsOfThree = parts.slice(1).every((p) => p.length === 3);
    if (parts.length > 2) {
      if (!groupsOfThree) return NaN;
      s = parts.join("");
    } else if (groupsOfThree && /^[+-]?[1-9]\d{0,2}$/.test(parts[0])) {
      // "2.000" → dois mil
      s = parts.join("");
    }
  }
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
  return Number(s);
}
