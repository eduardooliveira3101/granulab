import type { FieldKey } from "../lib/granulometry";
import { num, parseDecimal } from "../lib/format";

interface Props {
  total: string;
  partial: string;
  errors: Partial<Record<FieldKey, string>>;
  onChange: (field: "total" | "partial", value: string) => void;
}

const FIELDS = [
  { key: "total", label: "Amostra total seca", hint: "Base do peneiramento grosso", placeholder: "Ex.: 2.000" },
  { key: "partial", label: "Porção fina seca", hint: "Passante na nº 10, base do fino", placeholder: "Ex.: 120" },
] as const;

/** Mostra como o número foi lido quando o texto tem separadores, evitando ambiguidades como "2.000". */
function readAs(raw: string) {
  if (!/[.,\s]/.test(raw.trim())) return null;
  const v = parseDecimal(raw);
  return Number.isFinite(v) ? `lido como ${num(v)} g` : null;
}

export function MassFields({ total, partial, errors, onChange }: Props) {
  const values = { total, partial };
  return (
    <div className="mass-fields">
      {FIELDS.map((f) => {
        const err = errors[f.key];
        const read = readAs(values[f.key]);
        return (
          <div className="field" key={f.key}>
            <label htmlFor={f.key}>
              {f.label} <span className="unit">(g)</span>
            </label>
            <input
              id={f.key}
              inputMode="decimal"
              autoComplete="off"
              placeholder={f.placeholder}
              value={values[f.key]}
              aria-invalid={!!err}
              aria-describedby={`${f.key}-hint`}
              onChange={(e) => onChange(f.key, e.target.value)}
            />
            <small id={`${f.key}-hint`} className={err ? "hint is-error" : "hint"}>
              {err ?? read ?? f.hint}
            </small>
          </div>
        );
      })}
    </div>
  );
}
