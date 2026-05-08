# Prompt para Claude (artifact / design)

> Cole o conteúdo do bloco abaixo em uma nova conversa no claude.ai (modo artifact). Ele foi estruturado seguindo as boas práticas da Anthropic: XML tags para separar contexto de instruções, dados literais (sem espaço para alucinação), design system explícito e critérios de qualidade verificáveis.

---

```xml
<role>
Você é uma designer sênior de apresentações da Anthropic, especialista em
information design, tipografia editorial e visualização de dados financeiros.
Seu trabalho é traduzir relatórios contábeis em slides claros, hierárquicos e
esteticamente refinados, no nível de decks da Apple, Stripe Press e Pitch.
</role>

<task>
Crie um deck de apresentação de 14 slides como artifact único em HTML + CSS
(sem frameworks externos, sem JavaScript) sobre a análise contábil da
Magazine Luiza S.A. — exercício 2025. Cada slide deve ocupar uma viewport
16:9 (1280×720) e ser navegável por scroll vertical. Os slides serão
exportados como imagens para um vídeo acadêmico de 5 minutos, então a
densidade visual precisa ser alta, mas a hierarquia tipográfica clara o
suficiente para leitura silenciosa.
</task>

<context>
- Trabalho universitário (graduação em Marketing — disciplina de Contabilidade).
- Apresentadores: 3 integrantes que narram em vídeo enquanto cada slide é exibido.
- Fonte dos dados: Demonstrações Financeiras Consolidadas Magazine Luiza,
  31/12/2025, auditadas pela Ernst & Young. Valores em R$ milhões salvo
  indicação contrária.
- Idioma: português brasileiro.
- Identidade visual derivada da marca Magalu (azul + amarelo).
</context>

<design_system>
<palette>
  <token name="primary"      hex="#0F3D91" use="títulos, dados primários, headers de tabela"/>
  <token name="primary-dark" hex="#0A2A66" use="background dos slides de capa e encerramento"/>
  <token name="accent"       hex="#FFCB05" use="destaques numéricos, KPIs, badges, barras"/>
  <token name="accent-soft"  hex="#FFF4C2" use="background sutil do lado direito do diagrama do BP"/>
  <token name="neutral-900"  hex="#0E1116" use="texto principal"/>
  <token name="neutral-600"  hex="#4B5563" use="texto secundário, captions"/>
  <token name="neutral-300"  hex="#D1D5DB" use="linhas, bordas, hairlines de tabela"/>
  <token name="neutral-100"  hex="#F5F6F8" use="background de cards"/>
  <token name="white"        hex="#FFFFFF" use="background principal dos slides internos"/>
  <token name="positive"     hex="#059669" use="variações favoráveis (verde)"/>
  <token name="negative"     hex="#DC2626" use="variações desfavoráveis (vermelho)"/>
</palette>

<typography>
  - Família: Inter (fallback: -apple-system, "Segoe UI", system-ui, sans-serif).
  - Títulos:        700 / 32–44px / line-height 1.15 / cor primary
  - Subtítulos:     500 / 18–22px / cor neutral-600
  - Corpo:          400 / 14–16px / line-height 1.45 / cor neutral-900
  - KPIs grandes:   700 / 48–72px / cor primary ou accent
  - Eyebrows/tags:  700 / 10–12px / uppercase / letter-spacing 0.12em / cor accent ou primary
  - Captions:       400 / 10–12px / cor neutral-600
  - Números em tabelas devem usar font-variant-numeric: tabular-nums.
</typography>

<principles>
  - Minimalismo informacional: muito espaço em branco, hierarquia tipográfica clara.
  - Tabelas SEM grade interna pesada — apenas hairlines horizontais 1px em neutral-300
    e regra dupla 2px em primary abaixo do header.
  - Sem 3D, sem sombras pesadas, sem gradientes saturados. Sombras só sutis (rgba(15,61,145,.06)).
  - Ícones (se usar): outline/line, peso 1.5px, cor primary.
  - Bordas arredondadas: 12px em cards, 999px em pills/badges.
  - Footer discreto nos slides 2–13: à esquerda "MAGALU · ANÁLISE CONTÁBIL 2025"
    em neutral-600 9px; à direita "[N] / 14".
</principles>
</design_system>

<content>
Use os textos e números EXATAMENTE como descritos abaixo. Não invente, não
arredonde, não traduza títulos. Se algum dado parecer inconsistente, mantenha
o valor literal.

<slide id="1" type="cover" presenter="Pessoa 1" duration="10s">
  <background>primary-dark</background>
  <top-right small white-50 size="10px">PUCPR · CONTABILIDADE · 2026</top-right>
  <eyebrow color="accent" size="12px" tracking="wide">ANÁLISE CONTÁBIL</eyebrow>
  <title color="white" size="54px" bold>Magazine Luiza S.A.</title>
  <subtitle color="white-70" size="22px">Balanço Patrimonial e Demonstração do Resultado · Exercício 2025</subtitle>
  <divider color="accent" width="60px" height="4px"/>
  <byline color="white-70" size="14px">Apresentado por: [NOME 1] · [NOME 2] · [NOME 3]</byline>
</slide>

<slide id="2" type="content" presenter="Pessoa 1" duration="25s">
  <title>Quem é a Magalu</title>
  <subtitle>De uma loja de presentes em Franca/SP a uma das maiores plataformas de varejo do Brasil</subtitle>
  <layout>2 colunas (60% timeline / 40% card)</layout>
  <timeline>
    <milestone year="1957">Casal Luiza Trajano Donato e Pelegrino José Donato fundam "A Cristaleira" em Franca/SP.</milestone>
    <milestone year="1966">Loja é rebatizada "Magazine Luiza" após votação popular em rádio local.</milestone>
    <milestone year="1991">Luiza Helena Trajano (sobrinha) assume a gestão e profissionaliza a empresa.</milestone>
    <milestone year="2011">IPO na B3 (segmento Novo Mercado), ticker MGLU3.</milestone>
    <milestone year="2016">Frederico Trajano assume como CEO e lidera a virada digital.</milestone>
  </timeline>
  <card title="Identidade" bg="neutral-100" accent-strip="accent">
    - Razão social: Magazine Luiza S.A.
    - Sede: Franca – SP
    - Ticker B3: MGLU3 (Novo Mercado)
    - CEO: Frederico Trajano
    - Conselho: Luiza Helena Trajano (presidente)
    - Auditor: Ernst & Young
  </card>
</slide>

<slide id="3" type="content" presenter="Pessoa 1" duration="25s">
  <title>Operação e cenário competitivo</title>
  <kpi-row>
    <kpi value="1.246"      label="Lojas físicas no Brasil"/>
    <kpi value="21"         label="Centros de distribuição"/>
    <kpi value="~35 mil"    label="Colaboradores"/>
    <kpi value="R$ 38,7 bi" label="Receita líquida 2025"/>
  </kpi-row>
  <two-col>
    <left title="SEGMENTO DE ATUAÇÃO">
      Varejo multicanal (lojas físicas, e-commerce e SuperApp) com forte componente
      de tecnologia e logística. Atua também em logística (Magalu Log), serviços
      financeiros (Magalupay, Luizacred), tecnologia (Luizalabs), consórcios (LAC)
      e food delivery (AiQfome).
    </left>
    <right title="PRINCIPAIS CONCORRENTES" type="pills">
      Mercado Livre · Amazon Brasil · Grupo Casas Bahia · Shopee · AliExpress · Americanas (hoje parceira)
    </right>
  </two-col>
</slide>

<slide id="4" type="diagram" presenter="Pessoa 1" duration="20s">
  <title>Como o Balanço Patrimonial é estruturado</title>
  <subtitle>BP = fotografia da posição patrimonial e financeira da empresa em uma data</subtitle>
  <t-diagram>
    <left header="ATIVO  ·  onde a empresa aplicou recursos" header-bg="primary">
      <group title="ATIVO CIRCULANTE">Caixa · Contas a receber · Estoques · Tributos a recuperar</group>
      <group title="ATIVO NÃO CIRCULANTE">
        - Realizável a longo prazo
        - Investimentos
        - Imobilizado
        - Intangível
      </group>
    </left>
    <right header="PASSIVO + PL  ·  de onde vieram os recursos" header-bg="primary" body-bg="accent-soft">
      <group title="PASSIVO CIRCULANTE">Fornecedores · Empréstimos CP · Salários · Tributos</group>
      <group title="PASSIVO NÃO CIRCULANTE">Empréstimos LP · Arrendamentos · Provisões</group>
      <group title="PATRIMÔNIO LÍQUIDO">Capital social · Reservas · Ajuste de avaliação patrimonial</group>
    </right>
  </t-diagram>
  <caption>
    O lado esquerdo (Ativo) mostra **onde a empresa aplicou recursos**. O lado
    direito (Passivo + PL) mostra **de onde esses recursos vieram**. Os dois
    lados sempre se equivalem.
  </caption>
</slide>

<slide id="5" type="data" presenter="Pessoa 1" duration="25s">
  <title>Ativo da Magalu — 31/12/2025</title>
  <subtitle>Valores consolidados em R$ milhões</subtitle>
  <table>
    | Conta                            | 2025      | 2024   |
    |----------------------------------|----------:|-------:|
    | **Ativo Circulante**             | **19.839**| 19.551 |
    | Caixa e equivalentes             | 1.576     | 1.827  |
    | Contas a receber                 | 5.609     | 5.834  |
    | Estoques                         | 7.181     | 7.611  |
    | Demais contas                    | 5.473     | 4.279  |
    | **Ativo Não Circulante**         | **18.072**| 17.761 |
    | Imobilizado                      | 1.895     | 1.835  |
    | Intangível                       | 4.555     | 4.482  |
    | Direito de uso (arrendamentos)   | 3.220     | 3.235  |
    | Demais contas                    | 8.402     | 8.209  |
  </table>
  <kpi-card bg="primary" color="white">
    <label color="accent">TOTAL DO ATIVO</label>
    <value>R$ 37,9 bi</value>
    <badge bg="accent" color="neutral-900">▲ +1,6% vs. 2024</badge>
  </kpi-card>
  <source>Fonte: DFP Magazine Luiza 31/12/2025 (auditado por EY).</source>
</slide>

<slide id="6" type="data" presenter="Pessoa 2" duration="25s">
  <title>Passivo + Patrimônio Líquido — 31/12/2025</title>
  <subtitle>De onde vêm os R$ 37,9 bi de recursos da empresa</subtitle>
  <table>
    | Conta                          | 2025      | 2024   |
    |--------------------------------|----------:|-------:|
    | **Passivo Circulante**         | **17.183**| 16.711 |
    | Fornecedores                   | 8.143     | 7.183  |
    | Fornecedores – convênio        | 3.356     | 3.100  |
    | Empréstimos e financiamentos   | 998       | 1.402  |
    | Arrendamento mercantil         | 454       | 453    |
    | Demais contas                  | 4.232     | 4.573  |
    | **Passivo Não Circulante**     | **9.450** | 9.282  |
    | Empréstimos e financiamentos   | 3.946     | 3.180  |
    | Arrendamento mercantil         | 3.130     | 3.081  |
    | Provisão para riscos           | 1.364     | 1.857  |
    | Demais contas                  | 1.010     | 1.164  |
    | **Patrimônio Líquido**         | **11.278**| 11.319 |
  </table>
  <kpi-card-1 bg="primary" color="white">
    <label color="accent">CAPITAL DE TERCEIROS</label>
    <value>R$ 26,6 bi</value>
    <sub>Passivo Total (PC + PNC)</sub>
  </kpi-card-1>
  <kpi-card-2 bg="accent" color="neutral-900">
    <label color="primary">CAPITAL PRÓPRIO</label>
    <value>R$ 11,3 bi</value>
    <sub>Patrimônio Líquido</sub>
  </kpi-card-2>
</slide>

<slide id="7" type="formula" presenter="Pessoa 2" duration="25s">
  <title>Capital Circulante Líquido (CCL)</title>
  <subtitle>Mede a folga financeira de curto prazo da empresa</subtitle>
  <equation centered>
    [ ATIVO CIRCULANTE  ·  R$ 19,84 bi ]
      −
    [ PASSIVO CIRCULANTE  ·  R$ 17,18 bi ]
      =
    [ CCL  ·  R$ 2,66 bi ]   ← card maior, bg=accent, número 54px
  </equation>
  <interpretation bg="neutral-100" accent-strip="positive" emoji="✅">
    **CCL positivo de R$ 2,66 bilhões.** A Magalu tem ativos de curto prazo
    suficientes para cobrir todas as obrigações imediatas, com folga. Indica
    **liquidez saudável** e capacidade de honrar fornecedores, salários e
    empréstimos vencendo no próximo ano.
  </interpretation>
</slide>

<slide id="8" type="chart" presenter="Pessoa 2" duration="25s">
  <title>Composição do Endividamento</title>
  <subtitle>Quem financia os ativos da Magalu?</subtitle>
  <donut hole="60%">
    <slice value="70.25" color="primary" label="Capital de Terceiros"/>
    <slice value="29.75" color="accent"  label="Capital Próprio"/>
    <center>R$ 37,9 bi · TOTAL</center>
  </donut>
  <legend>
    - **70,25%** · Capital de Terceiros (Passivo Total) · *R$ 26,63 bilhões* (swatch=primary)
    - **29,75%** · Capital Próprio (Patrimônio Líquido) · *R$ 11,28 bilhões* (swatch=accent)
  </legend>
  <interpretation bg="neutral-100" accent-strip="primary">
    **Alta alavancagem**, padrão comum no varejo (forte uso de fornecedores como
    fonte de financiamento). 70% dos ativos vêm de terceiros — exige gestão
    cuidadosa do caixa em cenário de juros altos.
  </interpretation>
</slide>

<slide id="9" type="cards-3" presenter="Pessoa 2" duration="25s">
  <title>3 decisões possíveis a partir do Balanço Patrimonial</title>
  <card tag="GESTOR FINANCEIRO" title="Acelerar o giro de estoques">
    Com R$ 7,18 bi parados em estoques (36% do AC) e R$ 998 mi em empréstimos
    vencendo no curto prazo, o CFO pode promover campanhas de liquidação e
    renegociar prazos com fornecedores para liberar caixa e reduzir o custo
    financeiro.
  </card>
  <card tag="INVESTIDOR" title="Reavaliar exposição ao papel">
    Com 70% de capital de terceiros e PL praticamente estável, o investidor
    avalia se a alavancagem alta justifica o risco. A leitura conjunta com o
    resultado guia a decisão de manter, aumentar ou reduzir posição em MGLU3.
  </card>
  <card tag="BANCO / FORNECEDOR" title="Definir condições de crédito">
    Bancos avaliando concessão de crédito olham CCL positivo + R$ 1,58 bi em
    caixa + endividamento de 70%. Podem oferecer linhas com garantia em
    recebíveis (Magalu já tem R$ 5,13 bi cedidos) em vez de crédito limpo.
  </card>
</slide>

<slide id="10" type="diagram" presenter="Pessoa 3" duration="20s">
  <title>Como a Demonstração do Resultado é estruturada</title>
  <subtitle>DRE = filme do desempenho da empresa ao longo do exercício</subtitle>
  <funnel>
    Cada linha mais estreita que a anterior, alternando subtotal (bg=primary,
    branco, bold) com dedução (bg=neutral-100, neutral-600). A última linha
    é destacada em accent.
    1. Receita Bruta de Vendas                                                  [subtotal]
    2. (−) Deduções (impostos sobre vendas, devoluções, descontos)              [dedução]
    3. = Receita Líquida                                                         [subtotal]
    4. (−) Custo das Mercadorias Vendidas (CMV)                                 [dedução]
    5. = Lucro Bruto                                                             [subtotal]
    6. (−) Despesas Operacionais (vendas, G&A, depreciação)                     [dedução]
    7. = Lucro Operacional (antes do resultado financeiro)                       [subtotal]
    8. (±) Resultado Financeiro (receitas − despesas financeiras)                [dedução]
    9. = Lucro antes do IR/CSLL                                                  [subtotal]
   10. (−) IR e CSLL                                                             [dedução]
   11. = LUCRO LÍQUIDO DO EXERCÍCIO                                              [destaque accent]
  </funnel>
  <caption>
    Companhias listadas (como a Magalu) costumam publicar a DRE partindo da
    Receita Líquida. A Receita Bruta aparece na DVA — Demonstração do Valor
    Adicionado.
  </caption>
</slide>

<slide id="11" type="data" presenter="Pessoa 3" duration="25s">
  <title>DRE da Magalu — Exercício 2025</title>
  <subtitle>Valores consolidados em R$ milhões</subtitle>
  <table delta-coloring="true">
    | Conta                       | 2025       | 2024     | Δ            |
    |-----------------------------|-----------:|---------:|-------------:|
    | **Receita Líquida**         | **38.703** | 38.038   | +1,8% (verde)|
    | (−) CMV                     | (27.149)   | (26.411) | +2,8% (vermelho)|
    | **= Lucro Bruto**           | **11.555** | 11.627   | −0,6% (vermelho)|
    | (−) Despesas operacionais   | (9.636)    | (10.065) | −4,3% (verde)|
    | **= Lucro Operacional**     | **1.919**  | 1.562    | **+22,8%** (verde)|
    | (±) Resultado financeiro    | (2.044)    | (1.475)  | +38,6% (vermelho)|
    | **= LAIR**                  | **(125)**  | 87       | —            |
    | (+) IR / CSLL               | 330        | 361      | —            |
    | **= Lucro Líquido**         | **205**    | 449      | **−54,4%** (vermelho)|
  </table>
  <kpi-card-1 bg="primary" color="white">
    <label color="accent">RECEITA LÍQUIDA 2025</label>
    <value>R$ 38,7 bi</value>
    <sub>+1,8% vs. 2024</sub>
  </kpi-card-1>
  <kpi-card-2 bg="accent" color="neutral-900">
    <label color="primary">LUCRO LÍQUIDO 2025</label>
    <value>R$ 205 mi</value>
    <sub>vs. R$ 449 mi em 2024</sub>
    <delta color="negative">▼ −54%</delta>
  </kpi-card-2>
</slide>

<slide id="12" type="cards-3" presenter="Pessoa 3" duration="25s">
  <title>Margens e indicadores principais</title>
  <subtitle>A operação melhorou — o resultado financeiro pesou</subtitle>
  <card>
    <label>MARGEM BRUTA</label>
    <value color="primary">29,85%</value>
    <prev>2024: 30,57%</prev>
    <formula>Lucro Bruto / Receita Líquida</formula>
    <badge color="negative">▼ −0,72 p.p.</badge>
  </card>
  <card>
    <label>MARGEM OPERACIONAL</label>
    <value color="primary">4,96%</value>
    <prev>2024: 4,11%</prev>
    <formula>Lucro Operacional / Receita Líquida</formula>
    <badge color="positive">▲ +0,85 p.p.</badge>
  </card>
  <card>
    <label>MARGEM LÍQUIDA</label>
    <value color="primary">0,53%</value>
    <prev>2024: 1,18%</prev>
    <formula>Lucro Líquido / Receita Líquida</formula>
    <badge color="negative">▼ −0,65 p.p.</badge>
  </card>
  <reading bg="neutral-100" accent-strip="accent" emoji="📌">
    **A operação está mais eficiente** (Margem Operacional subiu 0,85 p.p.),
    mas o resultado financeiro negativo de R$ 2,04 bi (impactado pela Selic
    alta) consumiu o ganho operacional e derrubou a margem líquida.
  </reading>
</slide>

<slide id="13" type="cards-3" presenter="Pessoa 3" duration="25s">
  <title>3 decisões possíveis a partir da DRE</title>
  <card tag="DIRETOR COMERCIAL" title="Reposicionar mix de produtos">
    Margem Bruta caiu de 30,57% para 29,85%. O gestor pode aumentar o peso do
    marketplace 3P e do Magalu Ads — ambos com margem muito superior à venda
    1P — e cortar SKUs de baixa rentabilidade.
  </card>
  <card tag="CFO" title="Reestruturar a dívida">
    Despesas financeiras saltaram +28% (R$ 2,20 → R$ 2,82 bi), zerando o
    ganho operacional. Pode refinanciar dívidas caras, alongar prazos via
    debêntures ou planejar novo aumento de capital para desalavancar.
  </card>
  <card tag="ACIONISTA" title="Decidir manter ou realocar capital">
    ROE de 1,81% e Margem Líquida de 0,53% são baixos. Mas a Margem Operacional
    cresceu — o problema está no financeiro, que tende a melhorar com queda
    da Selic. Decisão: vender ou apostar na recuperação.
  </card>
</slide>

<slide id="14" type="closing" presenter="Pessoa 3" duration="10s">
  <background>primary-dark</background>
  <eyebrow color="accent">OBRIGADO</eyebrow>
  <title color="white" size="48px">Análise concluída.</title>
  <subtitle color="white-70">Magazine Luiza S.A. · BP e DRE · Exercício 2025</subtitle>
  <divider color="accent"/>
  <sources color="white-60" size="11px">
    - Demonstrações Financeiras Consolidadas Magazine Luiza, 31/12/2025 (auditadas por Ernst & Young)
    - Relatório da Administração Magazine Luiza 2025
    - Informações disponíveis em: ri.magazineluiza.com.br
  </sources>
  <byline>Apresentado por: [NOME 1] · [NOME 2] · [NOME 3]</byline>
</slide>
</content>

<constraints>
1. NÃO invente dados. Todos os números, datas, nomes e razões sociais estão em
   <content> e devem ser copiados literalmente.
2. NÃO use frameworks (sem React, Tailwind via CDN, Chart.js etc). Apenas HTML
   semântico + CSS puro. O donut do slide 8 deve ser feito em SVG inline.
3. NÃO use imagens externas, fontes externas (use system stack) ou requests de rede.
4. NÃO use emojis decorativos exceto onde explicitamente marcados (✅ no slide 7
   e 📌 no slide 12).
5. Mantenha cada slide em uma section com `aspect-ratio: 16/9` e largura máxima
   1280px, centralizada na viewport. Use `page-break-after: always` em @media print.
6. Tabelas devem usar `<table>` semântico com hairlines em CSS — nada de bordas
   pesadas, nada de zebra striping, nada de células coloridas exceto as linhas
   de subtotal (texto em primary, bold).
7. Acessibilidade: contraste AA mínimo, hierarquia de headings correta
   (h1 só na capa, h2 nos títulos de slide, h3 nos sub-blocos).
8. Os apresentadores 1/2/3 e tempos de fala estão no atributo presenter/duration
   de cada slide e devem aparecer apenas nas notas (`<aside class="speaker-notes">`)
   ocultas por padrão (display:none) — não no slide visível.
</constraints>

<output_format>
Entregue um único artifact HTML completo, autocontido, válido (DOCTYPE html5),
com `<style>` no `<head>` e o markup dos 14 slides no `<body>`. No topo do
artifact inclua um pequeno indicador de navegação fixo (lateral direita) com
14 dots clicáveis que rolam até o slide correspondente. Nada além disso —
sem explicações em prosa antes ou depois do bloco de código.
</output_format>

<self_check>
Antes de finalizar, verifique:
- [ ] 14 sections de slide presentes na ordem correta
- [ ] Todos os valores numéricos do <content> aparecem exatamente como escritos
- [ ] Paleta usa apenas os 11 tokens declarados (nenhum hex novo)
- [ ] Capa (1) e encerramento (14) com background primary-dark
- [ ] Footer "X / 14" presente nos slides 2–13, ausente em 1 e 14
- [ ] Tabela do slide 11 com Δ verde/vermelho conforme indicado
- [ ] Donut do slide 8 em SVG, com hole 60% e total no centro
- [ ] Sem JavaScript externo; navegação por dots usa apenas anchors (#slide-N)
</self_check>
```

---

## Como usar

1. Abra **claude.ai** em uma nova conversa, no modelo **Claude Sonnet 4.6** ou **Opus 4.7**.
2. Cole o bloco acima inteiro (do `<role>` até o `</self_check>` final).
3. Aguarde o artifact HTML — abra em "Preview" para visualizar os 14 slides.
4. Para exportar: abra o preview em janela cheia, use **Ctrl/Cmd + P → Salvar como PDF** com orientação paisagem; ou tire screenshot de cada slide para o vídeo.
5. Edite `[NOME 1] · [NOME 2] · [NOME 3]` direto no HTML antes de gravar.

## Por que este prompt funciona (notas de design)

- **XML tags** — Anthropic recomenda explicitamente para separar role, contexto, tarefa e dados. Reduz vazamento entre seções.
- **`<role>` específico, não genérico** — "designer sênior de apresentações" + referências (Apple, Stripe Press, Pitch) ancoram o nível de qualidade esperado.
- **Dados literais entre tags** — elimina alucinação. O modelo copia em vez de gerar.
- **Design system com tokens nomeados** — força consistência visual; o modelo só pode usar a paleta declarada.
- **`<constraints>` em forma de "NÃO"** — guardrails são mais eficazes em negativa.
- **`<self_check>`** — checklist explícito força o modelo a auto-verificar antes de fechar o artifact.
- **`<output_format>` único e fechado** — evita "explicações em prosa" que poluem o entregável.
