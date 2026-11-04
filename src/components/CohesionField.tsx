import type { Cohesion } from "../lib/granulometry";

const OPTIONS: { value: Cohesion; label: string }[] = [
  { value: "no", label: "Não coesivo" },
  { value: "yes", label: "Coesivo" },
  { value: "unknown", label: "Não confirmado" },
];

interface Props {
  value: Cohesion;
  onChange: (value: Cohesion) => void;
}

/** A granulometria não mede coesão; o laboratório informa o que já foi caracterizado. */
export function CohesionField({ value, onChange }: Props) {
  return (
    <fieldset className="cohesion">
      <legend>Comportamento do solo</legend>
      <p className="hint">Confirmado pelo laboratório. O peneiramento sozinho não indica coesão.</p>
      <div className="segmented">
        {OPTIONS.map((o) => (
          <label key={o.value} className={value === o.value ? "is-on" : undefined}>
            <input
              type="radio"
              name="cohesion"
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
