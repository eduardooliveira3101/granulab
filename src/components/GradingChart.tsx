import { num, pct } from "../lib/format";
import { FINES_LIMIT, N200, SIEVES } from "../lib/sieves";

const W = 440;
const H = 250;
const PAD = { l: 44, r: 14, t: 14, b: 40 };
const X_MIN = Math.log10(0.05);
const X_MAX = Math.log10(100);
const TICKS = [0.075, 0.15, 0.42, 2, 4.76, 19.1, 76.2];

const x = (mm: number) => PAD.l + ((Math.log10(mm) - X_MIN) / (X_MAX - X_MIN)) * (W - PAD.l - PAD.r);
const y = (p: number) => PAD.t + (1 - p / 100) * (H - PAD.t - PAD.b);

// Faixas das frações, na mesma cor das barras de composição.
const BANDS = [
  { from: 2, to: 100, cls: "band-gravel" },
  { from: 0.42, to: 2, cls: "band-coarse" },
  { from: 0.15, to: 0.42, cls: "band-medium" },
  { from: 0.075, to: 0.15, cls: "band-fine" },
  { from: 0.05, to: 0.075, cls: "band-silt" },
];

export function GradingChart({ passing }: { passing: number[] }) {
  const points = passing.map((p, i) => `${x(SIEVES[i].mm)},${y(p)}`).join(" ");
  const fines = passing[N200];
  return (
    <figure className="chart">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Curva granulométrica: percentual passante por abertura em escala logarítmica. Passante na nº 200: ${pct(fines)}%.`}
      >
        {BANDS.map((b) => (
          <rect
            key={b.cls}
            className={b.cls}
            x={x(b.from)}
            y={PAD.t}
            width={x(b.to) - x(b.from)}
            height={H - PAD.t - PAD.b}
          />
        ))}
        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line className="grid" x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} />
            <text className="axis" x={PAD.l - 8} y={y(v) + 4} textAnchor="end">
              {v}%
            </text>
          </g>
        ))}
        {TICKS.map((t) => (
          <text key={t} className="axis" x={x(t)} y={H - PAD.b + 16} textAnchor="middle">
            {num(t)}
          </text>
        ))}
        <text className="axis" x={(PAD.l + W - PAD.r) / 2} y={H - 6} textAnchor="middle">
          Abertura (mm), escala logarítmica
        </text>

        {/* Limite de finos da triagem, marcado na nº 200 */}
        <line className="limit" x1={x(0.075) - 16} x2={x(0.075) + 16} y1={y(FINES_LIMIT)} y2={y(FINES_LIMIT)} />
        <text className="limit-label" x={x(0.075) + 20} y={y(FINES_LIMIT) + 4}>
          {FINES_LIMIT}%
        </text>

        <polyline className="curve" points={points} />
        {passing.map((p, i) => (
          <circle key={i} className={i === N200 ? "dot dot-key" : "dot"} cx={x(SIEVES[i].mm)} cy={y(p)} r={i === N200 ? 4.5 : 3}>
            <title>{`${SIEVES[i].label} · ${num(SIEVES[i].mm)} mm: ${pct(p)}% passante`}</title>
          </circle>
        ))}
      </svg>
    </figure>
  );
}
