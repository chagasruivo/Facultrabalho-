import { useState } from 'react'
import Hourglass from '../components/Hourglass'
import { SectionTitle } from '../components/ui'

function Section({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-line">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-5 text-left"
      >
        <span className="display text-lg sm:text-xl">{title}</span>
        <span aria-hidden="true" className="text-ink-soft">
          {open ? '−' : '+'}
        </span>
      </button>
      {open ? <div className="pb-6 text-[15px] leading-relaxed text-ink">{children}</div> : null}
    </div>
  )
}

export default function Estrategia() {
  return (
    <div className="space-y-6">
      <SectionTitle caption="Referência. Esta aba é leitura — a bússola sempre à mão.">
        Estratégia & posicionamento
      </SectionTitle>

      <div>
        <Section title="Posicionamento" defaultOpen>
          <dl className="space-y-4">
            <div>
              <dt className="label">Promessa</dt>
              <dd className="mt-1">
                Atender mais clientes na metade do tempo — faturar mais vivendo mais.
              </dd>
            </div>
            <div>
              <dt className="label">Inimigo nº 1</dt>
              <dd className="mt-1">
                Ser escravo do dinheiro e do trabalho. Tarefa não é resultado.
              </dd>
            </div>
            <div>
              <dt className="label">Base de tudo</dt>
              <dd className="mt-1">Fé.</dd>
            </div>
          </dl>
        </Section>

        <Section title="A Ampulheta — as 3 zonas">
          <Hourglass />
          <ul className="mt-6 space-y-3">
            <li>
              <span className="label">Topo · Comunidade</span>
              <p className="mt-1">Conteúdo que atrai e aquece — frases 6s, fé, zeitgeist.</p>
            </li>
            <li>
              <span className="label">Meio · Venda</span>
              <p className="mt-1">
                O gargalo: social selling inbound, conversa puxada a partir da interação.
              </p>
            </li>
            <li>
              <span className="label">Base · Alcance retroalimentado</span>
              <p className="mt-1">
                Resultado e prova voltam pro topo e alimentam o próximo ciclo de atração.
              </p>
            </li>
          </ul>
        </Section>

        <Section title="Os 2 motores">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <span className="label">Motor 1 · Perfil do Igor</span>
              <p className="mt-2">
                Prova de construtor. Building in public: o que está sendo feito, com número, na
                frente de todo mundo.
              </p>
            </div>
            <div>
              <span className="label">Motor 2 · Canal Iasmyn</span>
              <p className="mt-2">
                Distribuição e autoridade emprestada pro público de social media. Provavelmente a
                fonte mais rápida do 1º cliente.
              </p>
            </div>
          </div>
        </Section>

        <Section title="Social selling inbound">
          <ol className="space-y-2">
            <li>1. Seguidor interage (comentário, story, salvamento).</li>
            <li>2. Igor percebe a interação.</li>
            <li>3. Puxa a conversa a partir daquela interação — nunca do nada.</li>
            <li>4. Call.</li>
          </ol>
          <p className="mt-4 text-sm text-ink-soft">Nada de lista fria. Nada de DM em massa.</p>
        </Section>

        <Section title="Formatos prioritários">
          <ul className="space-y-2">
            <li>· Bater no inimigo comum</li>
            <li>· Storytelling da cozinha (building in public)</li>
            <li>· Zeitgeist (teste)</li>
          </ul>
        </Section>

        <Section title="As 3 fases (90 dias)">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-ink-soft">
                <th className="py-2 font-normal">Fase</th>
                <th className="py-2 font-normal">Semanas</th>
                <th className="py-2 font-normal">Foco</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-line">
                <td className="py-3">Semente</td>
                <td className="py-3 tabular-nums">1–4</td>
                <td className="py-3">Rodar a cadência cheia e acumular repetições.</td>
              </tr>
              <tr className="border-b border-line">
                <td className="py-3">Comunidade</td>
                <td className="py-3 tabular-nums">5–8</td>
                <td className="py-3">Ler o acumulado, aquecer o topo, um teste novo.</td>
              </tr>
              <tr>
                <td className="py-3">Venda interna</td>
                <td className="py-3 tabular-nums">9–12</td>
                <td className="py-3">Dobrar no vencedor e converter a conversa em cliente.</td>
              </tr>
            </tbody>
          </table>
        </Section>
      </div>
    </div>
  )
}
