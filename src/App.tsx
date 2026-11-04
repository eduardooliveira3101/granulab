import { useMemo, useRef, useState } from "react";
import { analyze, screen, type Analysis, type Cohesion, type FieldError, type FieldKey } from "./lib/granulometry";
import { buildReport } from "./lib/report";
import { emptyDraft, useDraft } from "./useDraft";
import { MassFields } from "./components/MassFields";
import { SieveTable } from "./components/SieveTable";
import { CohesionField } from "./components/CohesionField";
import { ResultPanel } from "./components/ResultPanel";
import { TechnicalDialog } from "./components/TechnicalDialog";

const EXAMPLE = {
  total: "2.000",
  partial: "120",
  retained: ["0", "0", "0", "0", "0", "0", "0", "0", "0", "40", "80", "33,2", "52,3", "29,4"],
};

export function App() {
  const [draft, setDraft] = useDraft();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [notice, setNotice] = useState("");
  const [showRules, setShowRules] = useState(false);
  const resultRef = useRef<HTMLElement>(null);

  const fieldErrors = useMemo(() => {
    const map: Partial<Record<FieldKey, string>> = {};
    errors.forEach((e) => e.field && !map[e.field] && (map[e.field] = e.message));
    return map;
  }, [errors]);

  // Cálculo pronto vale só para as massas atuais; a coesão atualiza a triagem na hora.
  const screening = analysis ? screen(analysis.fines, draft.cohesion) : null;

  function invalidate() {
    setAnalysis(null);
    setErrors([]);
    setNotice("");
  }

  function update(patch: Partial<typeof draft>) {
    setDraft((d) => ({ ...d, ...patch }));
    invalidate();
  }

  function setRetained(i: number, value: string) {
    setDraft((d) => {
      const retained = [...d.retained];
      retained[i] = value;
      return { ...d, retained };
    });
    invalidate();
  }

  function check() {
    const r = analyze(draft);
    if (!r.ok) {
      setAnalysis(null);
      setErrors(r.errors);
      const first = r.errors.find((e) => e.field)?.field;
      if (first) document.getElementById(first)?.focus();
      return;
    }
    setErrors([]);
    setAnalysis(r.analysis);
    if (window.innerWidth < 900)
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function loadExample() {
    setDraft((d) => ({ ...d, ...EXAMPLE, retained: [...EXAMPLE.retained] }));
    invalidate();
    setNotice("Exemplo fictício carregado para demonstração.");
  }

  function clear() {
    setDraft(emptyDraft());
    invalidate();
  }

  function download() {
    if (!analysis || !screening) return;
    const text = buildReport(analysis, draft.cohesion, screening);
    const url = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/plain;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "granulab-triagem.txt" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // A mensagem completa fica junto do campo; aqui só um aviso perto do botão.
  const formError =
    errors.find((e) => !e.field)?.message ??
    (errors.length ? "Confira o campo destacado em vermelho." : "");

  return (
    <>
      <header className="topbar">
        <div className="wordmark">
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M7 10h18M9 16h14M11 22h10" />
            <circle cx="16" cy="26.5" r="1.6" />
          </svg>
          <span>Granulab</span>
        </div>
        <button className="link" onClick={() => setShowRules(true)}>
          Base técnica
        </button>
      </header>

      <main>
        <section className="intro">
          <p className="eyebrow">Peneiramento · DNIT 459/2025–ME</p>
          <h1>Triagem granulométrica de solos</h1>
          <p className="lead">
            Informe as massas secas e os retidos parciais. O app calcula a curva, a composição e indica o próximo ensaio
            pelo teor de finos e pelo comportamento do solo. Tudo roda no seu navegador.
          </p>
        </section>

        <div className="layout">
          <section className="card" aria-labelledby="input-title">
            <p className="step">01</p>
            <h2 id="input-title">Massas e retidos parciais</h2>

            <MassFields
              total={draft.total}
              partial={draft.partial}
              errors={fieldErrors}
              onChange={(field, value) => update({ [field]: value })}
            />

            <SieveTable
              values={draft.retained}
              passing={analysis?.passing}
              errors={fieldErrors}
              onChange={setRetained}
              onSubmit={check}
            />

            <CohesionField value={draft.cohesion} onChange={(c: Cohesion) => setDraft((d) => ({ ...d, cohesion: c }))} />

            <div className="error" role="alert">
              {formError}
            </div>

            <button className="primary" onClick={check}>
              Checar granulometria
            </button>
            <div className="secondary-actions">
              <button onClick={loadExample}>Usar exemplo</button>
              <button onClick={clear}>Limpar dados</button>
            </div>
            <p className="muted" role="status">
              {notice}
            </p>
          </section>

          <ResultPanel
            ref={resultRef}
            analysis={analysis}
            screening={screening}
            cohesion={draft.cohesion}
            onDownload={download}
            onShowRules={() => setShowRules(true)}
          />
        </div>
      </main>

      <footer className="footer">
        Triagem preliminar. Não aprova ensaio nem substitui laudo. Os dados não saem do seu navegador.
      </footer>

      <TechnicalDialog open={showRules} onClose={() => setShowRules(false)} />
    </>
  );
}
