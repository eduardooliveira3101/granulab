import { Fragment, type KeyboardEvent } from "react";
import type { FieldKey } from "../lib/granulometry";
import { num, pct } from "../lib/format";
import { N10, SIEVES } from "../lib/sieves";

interface Props {
  values: string[];
  passing?: number[];
  errors: Partial<Record<FieldKey, string>>;
  onChange: (index: number, value: string) => void;
  onSubmit: () => void;
}

export function SieveTable({ values, passing, errors, onChange, onSubmit }: Props) {
  // Enter avança para a próxima peneira; na última, checa.
  function onKeyDown(e: KeyboardEvent<HTMLInputElement>, i: number) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (i < SIEVES.length - 1) document.getElementById(`sieve-${i + 1}`)?.focus();
    else onSubmit();
  }

  return (
    <div className="sieves" role="group" aria-label="Retido parcial por peneira">
      <div className="sieves-head" aria-hidden="true">
        <span>Peneira</span>
        <span>Retido (g)</span>
        <span>Passante</span>
      </div>
      {SIEVES.map((s, i) => {
        const id = `sieve-${i}` as const;
        const err = errors[id];
        return (
          <Fragment key={s.label}>
            {i === 0 && <p className="stage-label">Peneiramento grosso · base: amostra total</p>}
            {i === N10 + 1 && <p className="stage-label">Peneiramento fino · base: porção fina</p>}
            <div className={err ? "sieve-row has-error" : "sieve-row"}>
              <label htmlFor={id}>
                <strong>{s.label}</strong>
                <span className="mono">{num(s.mm)} mm</span>
              </label>
              <input
                id={id}
                inputMode="decimal"
                autoComplete="off"
                enterKeyHint={i < SIEVES.length - 1 ? "next" : "done"}
                placeholder="0"
                value={values[i]}
                aria-invalid={!!err}
                aria-label={`Retido parcial em gramas na peneira ${s.label}, ${num(s.mm)} milímetros`}
                onChange={(e) => onChange(i, e.target.value)}
                onKeyDown={(e) => onKeyDown(e, i)}
              />
              <span className="mono passing">{passing ? `${pct(passing[i])}%` : "—"}</span>
            </div>
            {err && <p className="row-error">{err}</p>}
          </Fragment>
        );
      })}
    </div>
  );
}
