import { BarRow, LineChart } from '../components/charts'
import { Card, Empty, Label, SectionTitle, Stat } from '../components/ui'
import { daysWithData, lastWeeks, streak, weekSummary } from '../lib/analytics'
import { addDays, formatShort, startOfWeek } from '../lib/date'
import { DIRECTS_TARGET } from '../lib/kpis'
import { useStore } from '../lib/store'

function delta(current, previous) {
  const d = current - previous
  if (d === 0) return { text: 'estável', tone: 'text-ink-soft' }
  return { text: `${d > 0 ? '+' : ''}${d} p.p.`, tone: d > 0 ? 'text-ink' : 'text-ink-soft' }
}

export default function Performance({ now }) {
  const { state } = useStore()
  const daily = state.daily

  const monday = startOfWeek(now)
  const current = weekSummary(daily, monday, now)
  const previous = weekSummary(daily, addDays(monday, -7), now)
  const weeks = lastWeeks(daily, 8, now)
  const days = streak(daily, now)
  const hasData = daysWithData(daily) > 0

  const directPoints = weeks.map((w) => ({ label: formatShort(w.monday), value: w.directs }))

  return (
    <div className="space-y-6">
      <SectionTitle caption="Consistência ao longo do tempo. Consistência vence pico isolado.">
        Performance
      </SectionTitle>

      {!hasData ? (
        <Empty>
          Ainda não há dias marcados. Marque as obrigações na Home — os gráficos aqui leem
          exatamente os mesmos dados.
        </Empty>
      ) : null}

      {/* KPI-estrela */}
      <Card className="border-ink">
        <Label>KPI-estrela · o que vira caixa</Label>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
          <Stat
            value={current.directs}
            label="Directs qualificados · semana atual"
            sub={`Meta de referência: ${DIRECTS_TARGET.min}–${DIRECTS_TARGET.max} por semana`}
          />
          <div className="text-sm text-ink-soft">
            Semana anterior: <span className="text-ink tabular-nums">{previous.directs}</span>
          </div>
        </div>
        <div className="mt-6">
          <LineChart
            points={directPoints}
            target={DIRECTS_TARGET}
            ariaLabel="Directs qualificados abertos por semana"
          />
        </div>
        <p className="mt-2 text-xs text-ink-soft">
          Conversa qualificada aberta é o número que faz dinheiro na fase 1. Seguidor e view não
          entram aqui.
        </p>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <Label>Consistência da semana</Label>
          <p className="mt-1 text-sm text-ink-soft">
            {current.isCurrent
              ? `${current.denominator} dia(s) corridos desta semana`
              : 'semana completa (7 dias)'}
          </p>
          <div className="mt-4 divide-y divide-line">
            {current.kpis.map((k) => (
              <BarRow
                key={k.id}
                label={k.label}
                value={k.pct}
                right={`${k.done}/${k.total} · ${k.pct}%`}
              />
            ))}
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <Label>Streak de consistência</Label>
            <div className="mt-4">
              <Stat
                value={days}
                label={days === 1 ? 'dia seguido' : 'dias seguidos'}
                sub="Mínimo do dia: postou + engajou."
              />
            </div>
          </Card>

          <Card>
            <Label>Semana atual vs. anterior</Label>
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-ink-soft">
                  <th className="py-2 font-normal">KPI</th>
                  <th className="py-2 text-right font-normal">Atual</th>
                  <th className="py-2 text-right font-normal">Anterior</th>
                  <th className="py-2 text-right font-normal">Δ</th>
                </tr>
              </thead>
              <tbody>
                {current.kpis.map((k, i) => {
                  const prev = previous.kpis[i]
                  const d = delta(k.pct, prev.pct)
                  return (
                    <tr key={k.id} className="border-b border-line last:border-0">
                      <td className="py-2">{k.label}</td>
                      <td className="py-2 text-right tabular-nums">{k.pct}%</td>
                      <td className="py-2 text-right tabular-nums text-ink-soft">{prev.pct}%</td>
                      <td className={`py-2 text-right tabular-nums ${d.tone}`}>{d.text}</td>
                    </tr>
                  )
                })}
                <tr>
                  <td className="py-2">Directs</td>
                  <td className="py-2 text-right tabular-nums">{current.directs}</td>
                  <td className="py-2 text-right tabular-nums text-ink-soft">{previous.directs}</td>
                  <td className="py-2 text-right tabular-nums text-ink-soft">
                    {current.directs - previous.directs > 0 ? '+' : ''}
                    {current.directs - previous.directs}
                  </td>
                </tr>
              </tbody>
            </table>
          </Card>
        </div>
      </div>

      <p className="text-xs text-ink-soft">
        Dia sem registro conta como não-feito. Alcance e seguidores, quando aparecerem, são sinal —
        não meta.
      </p>
    </div>
  )
}
