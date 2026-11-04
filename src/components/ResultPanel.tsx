import { forwardRef } from "react";
import { COHESION_LABEL, type Analysis, type Cohesion, type Screening } from "../lib/granulometry";
import { num, pct } from "../lib/format";
import { FINES_LIMIT } from "../lib/sieves";
import { GradingChart } from "./GradingChart";

interface Props {
  analysis: Analysis | null;
  screening: Screening | null;
  cohesion: Cohesion;
  onDownload: () => void;
  onShowRules: () => void;
}

const FRACTION_CLASS = ["f-gravel", "f-coarse", "f-medium", "f-fine", "f-silt"];

const mm = (d: number | null) => (d === null ? "—" : num(Math.round(d * 1000) / 1000));
const coef = (c: number | null) => (c === null ? "—" : num(Math.round(c * 100) / 100));

export const ResultPanel = forwardRef<HTMLElement, Props>(function ResultPanel(
  { analysis, screening, cohesion, onDownload, onShowRules },
  ref,
) {
  return (
    <aside className="result-col">
      <section ref={ref} className="card result" aria-live="polite" aria-labelledby="result-title">
        <p className="step">02</p>
        {!analysis || !screening ? (
          <div className="empty">
            <h2 id="result-title">Aguardando os retidos</h2>
            <p className="muted">
              Preencha as massas, os retidos parciais e o comportamento do solo. O resultado aparece aqui com a curva e a
              composição.
            </p>
          </div>
        ) : (
          <>
            <div className={`verdict tone-${screening.tone}`}>
              <span className="pill">{screening.tone === "green" ? "Indicação" : "Atenção"}</span>
              <h2 id="result-title">{screening.title}</h2>
              <p>{screening.detail}</p>
              <p className="verdict-meta">Comportamento do solo: {COHESION_LABEL[cohesion]}</p>
            </div>

            <div className="metrics">
              <div className={analysis.fines > FINES_LIMIT ? "metric over" : "metric"}>
                <small>Finos · passante nº 200</small>
                <strong className="mono">{pct(analysis.fines)}%</strong>
                <span>limite {FINES_LIMIT}%</span>
              </div>
              <div className="metric">
                <small>Retido na nº 200</small>
                <strong className="mono">{pct(100 - analysis.fines)}%</strong>
                <span>areia + pedregulho</span>
              </div>
            </div>

            <h3>Composição granulométrica</h3>
            <div className="stack" aria-hidden="true">
              {analysis.fractions.map((f, i) => (
                <span key={f.name} className={FRACTION_CLASS[i]} style={{ flexGrow: Math.max(f.value, 0) }} />
              ))}
            </div>
            <ul className="fractions">
              {analysis.fractions.map((f, i) => (
                <li key={f.name}>
                  <span className={`swatch ${FRACTION_CLASS[i]}`} />
                  <span>
                    {f.name}
                    <small>{f.range}</small>
                  </span>
                  <strong className="mono">{pct(f.value)}%</strong>
                </li>
              ))}
            </ul>

            <h3>Curva granulométrica</h3>
            <GradingChart passing={analysis.passing} />

            <h3>Diâmetros característicos</h3>
            <dl className="diameters">
              <div>
                <dt>D10</dt>
                <dd className="mono">{mm(analysis.diameters.d10)} mm</dd>
              </div>
              <div>
                <dt>D30</dt>
                <dd className="mono">{mm(analysis.diameters.d30)} mm</dd>
              </div>
              <div>
                <dt>D60</dt>
                <dd className="mono">{mm(analysis.diameters.d60)} mm</dd>
              </div>
              <div>
                <dt>Cu</dt>
                <dd className="mono">{coef(analysis.diameters.cu)}</dd>
              </div>
              <div>
                <dt>Cc</dt>
                <dd className="mono">{coef(analysis.diameters.cc)}</dd>
              </div>
            </dl>
            <p className="muted small">
              Interpolação em escala log entre peneiras. “—” quando o ponto cai fora da faixa ensaiada (por exemplo, D10
              abaixo de 0,075 mm).
            </p>

            <button className="ghost" onClick={onDownload}>
              Baixar resumo (.txt)
            </button>
          </>
        )}
      </section>

      <section className="note">
        <h3>Critério transparente</h3>
        <p>
          A DNIT 459/2025–ME orienta a análise granulométrica, mas não define sozinha a escolha entre compactação e
          índices de vazios. Esta triagem usa o critério do laboratório.
        </p>
        <button className="link" onClick={onShowRules}>
          Ver base técnica e limites
        </button>
      </section>
    </aside>
  );
});
