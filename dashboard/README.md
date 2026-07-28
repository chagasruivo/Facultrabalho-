# Dashboard Operacional SeuAgente

Dashboard de operação diária da fase zero (0 clientes → 1º cliente). SPA em React + Vite +
Tailwind, seis abas, sem backend: tudo persiste em `localStorage` sob a chave
`seuagente_dashboard`.

## Rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
npm run test     # testes de lógica (datas, ciclo, agregações)
npm run lint
```

## As 6 abas

| # | Aba | O que faz |
|---|---|---|
| 01 | Home | Checklist dos 6 KPIs booleanos do dia + directs abertos, peça do dia puxada do calendário |
| 02 | Performance | Consistência semanal por KPI, directs por semana (KPI-estrela), streak, atual vs. anterior |
| 03 | Calendário | Cadência editorial da semana, editável por slot, status puxado do `daily` |
| 04 | Estratégia | Referência read-only: posicionamento, Ampulheta, 2 motores, social selling, 3 fases |
| 05 | Canal Iasmyn | Registro manual de posts da Ias e leads gerados, total acumulado e gráfico semanal |
| 06 | Ciclo de teste | Início do ciclo, contador dia/semana/ciclo, cartões A/B/C, regra de decisão, anotações |

## Arquitetura de dados

Um único conjunto de KPIs diários (`src/lib/kpis.js`) alimenta Home e Performance — marcar na Home
muda o gráfico. Nada é duplicado.

```js
{
  cycleStartDate: "2026-07-28" | null,
  daily: { "2026-07-28": { roteiro, gravou, editou, postou, engajou, socialSelling, directsAbertos } },
  iasmyn: [{ id, data, tipoPost, alcance, salvamentos, leadsRecebidos, obs }],
  cycleNotes: { "1": "..." },
  calendar: { "<segunda ISO>": { 0: { peca, pilar, zona } } }   // overrides por semana
}
```

Decisões que valem registrar:

- **Datas sempre em fuso local.** `dateKey()` monta `YYYY-MM-DD` na mão; `toISOString()` jogaria
  a marcação da noite pro dia seguinte.
- **Semana começa na segunda**, alinhada ao calendário editorial (Seg→Dom).
- **Semana corrente usa dias corridos como denominador** na Performance — contar dias que ainda
  não aconteceram como "não feito" distorceria o percentual pra baixo.
- **Streak** = dias seguidos com `postou + engajou`. O dia de hoje ainda está em aberto: se ainda
  não bateu, o streak conta até ontem em vez de zerar.
- **Gráficos em SVG próprio**, sem biblioteca — preto sobre branco, controle total do traço.

## Design system

Placeholder até o print de referência chegar: branco no fundo, preto na letra, Merriweather 300 no
display, Inter no body, divisórias hairline. Tokens em `src/index.css` e `tailwind.config.js` —
trocar ali substitui o visual inteiro.

## Deploy (Vercel)

O `vercel.json` na raiz do repositório já aponta pra este subdiretório:

```json
{ "installCommand": "npm --prefix dashboard install",
  "buildCommand": "npm --prefix dashboard run build",
  "outputDirectory": "dashboard/dist" }
```

Importando o repositório no Vercel (ou rodando `vercel --prod` na raiz), não é preciso configurar
Root Directory na interface.
