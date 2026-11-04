# Granulab

Triagem granulométrica de solos no navegador. A partir das massas secas e dos retidos parciais por peneira, o app calcula a curva granulométrica, a composição por frações e os diâmetros característicos, e indica o próximo ensaio pelo teor de finos e pelo comportamento do solo.

Feito para uso em campo e em laboratório: funciona no celular, em modo claro e escuro, e nenhum dado sai do navegador.

## Funcionalidades

- **Peneiramento grosso e fino.** O grosso (3 ½″ a nº 10) usa a massa total; o fino (nº 40 a nº 200) usa a porção passante na nº 10, corrigida pelo passante nessa peneira.
- **Composição** em pedregulho, areia grossa, média e fina, e silte + argila.
- **Curva granulométrica** em escala logarítmica, com as faixas das frações e o limite de finos.
- **D10, D30, D60, Cu e Cc** por interpolação logarítmica entre peneiras.
- **Triagem** do próximo ensaio: finos ≤ 12% e solo não coesivo confirmado indicam índices de vazios máximo e mínimo; acima de 12% ou com coesão, avaliar compactação.
- **Validação explicada:** o app aponta a peneira com problema e diz por quê (soma acima da amostra, porção fina maior que o passante na nº 10, campo vazio).
- **Números em pt-BR:** aceita vírgula ou ponto decimal e separador de milhar (“1.234,5”, “2.000”).
- **Resumo em .txt** para anexar ao registro do ensaio.
- **Rascunho salvo** no navegador, para não perder o preenchimento ao recarregar.

## Base técnica

A DNIT 459/2025–ME orienta a análise granulométrica, mas não estabelece sozinha uma escolha binária entre ensaios. O limite de 12% de finos é um critério de laboratório. O app é uma triagem preliminar: não aprova ensaio nem emite laudo.

## Stack

React 18, TypeScript e Vite. Testes com Vitest. Sem backend.

```
src/
  lib/            regras de cálculo, sem dependência de interface
    sieves.ts       série de peneiras e limite de finos
    granulometry.ts validação, passantes, composição, diâmetros e triagem
    format.ts       leitura e formatação de números em pt-BR
    report.ts       resumo em texto
  components/     interface em React
  App.tsx         estado da tela
```

## Rodar

```bash
npm install
npm run dev     # desenvolvimento
npm test        # testes do motor de cálculo
npm run build   # build de produção em dist/
```

## Publicar

No Vercel, importe o repositório com o framework **Vite**. O `vercel.json` já define `npm run build` e a saída `dist`.
