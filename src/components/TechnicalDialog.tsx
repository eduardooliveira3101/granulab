import { useEffect, useRef } from "react";
import { FINES_LIMIT } from "../lib/sieves";

const DNIT_459 =
  "https://www.gov.br/dnit/pt-br/assuntos/planejamento-e-pesquisa/ipr/coletanea-de-normas/coletanea-de-normas/metodo-de-ensaio-me/dnit_459_2025_me_com_incorporacao_da_errata_1.pdf";

export function TechnicalDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog ref={ref} className="dialog" onClose={onClose} aria-labelledby="rules-title">
      <button className="close" onClick={onClose} aria-label="Fechar">
        ✕
      </button>
      <p className="eyebrow">Base técnica</p>
      <h2 id="rules-title">Uma triagem, com limites claros</h2>
      <p>
        A{" "}
        <a href={DNIT_459} target="_blank" rel="noopener noreferrer">
          DNIT 459/2025–ME, com Errata 1
        </a>{" "}
        estabelece a análise granulométrica. Ela não traz uma regra binária universal entre compactação e índices de
        vazios.
      </p>

      <h3>Critério da triagem</h3>
      <ul>
        <li>
          Até {FINES_LIMIT}% passante em 0,075 mm <b>e</b> material não coesivo confirmado: candidato a índices de vazios
          máximo e mínimo.
        </li>
        <li>Acima de {FINES_LIMIT}%, ou com comportamento coesivo: avaliar compactação com o responsável técnico.</li>
        <li>Finos dentro do limite, mas coesão não confirmada: confirmar a caracterização antes de escolher o ensaio.</li>
      </ul>
      <p>
        O limite de {FINES_LIMIT}% vem do critério do laboratório, com base na norma de índices de vazios. Os textos
        integrais da ABNT NBR 16840 e 16843 não foram validados nesta versão. Confira também a edição aplicável das
        normas, a dimensão máxima, as restrições de cada método, o equipamento e a especificação da obra. O app não aprova
        ensaio nem emite laudo.
      </p>

      <h3>Cálculo com massas</h3>
      <p>
        <b>Grosso:</b> passante = 100 × (massa total − retido acumulado) ÷ massa total.
        <br />
        <b>Fino:</b> passante = passante na nº 10 × (porção fina − retido fino acumulado) ÷ porção fina.
      </p>
      <p>
        Use massas secas já corrigidas; o app não calcula umidade nem sedimentação. As frações seguem as peneiras do
        modelo: pedregulho acima de 2 mm; areia grossa de 2 a 0,42 mm; média de 0,42 a 0,15 mm; fina de 0,15 a 0,075 mm;
        silte + argila abaixo de 0,075 mm. O peneiramento não separa silte de argila.
      </p>
      <p>
        D10, D30 e D60 são interpolados em escala logarítmica entre peneiras vizinhas. Cu = D60 ÷ D10 e Cc = D30² ÷ (D10 ×
        D60).
      </p>

      <h3>Números</h3>
      <p>
        Aceita vírgula ou ponto decimal e separador de milhar: “1.234,5”, “1234,5” e “1,234.5” valem o mesmo. Um ponto
        seguido de três dígitos é milhar (“2.000” = dois mil). Os percentuais aparecem com duas casas; os cálculos mantêm a
        precisão original.
      </p>
    </dialog>
  );
}
