import { Card, Label, ProgressBar, SectionTitle, Stat } from '../components/ui'
import { CYCLES, DECISION_RULES, TOTAL_DAYS, TOTAL_WEEKS, cycleOfWeek, cycleState } from '../lib/cycle'
import { addDays, dateKey, formatShort } from '../lib/date'
import { useStore } from '../lib/store'

export default function Ciclo({ now }) {
  const { state, startCycle, setCycleNote } = useStore()
  const cs = cycleState(state.cycleStartDate, now)

  return (
    <div className="space-y-6">
      <SectionTitle caption="Onde você está nos 90 dias e o que este ciclo pede.">
        Ciclo de teste
      </SectionTitle>

      {!cs ? (
        <Card className="border-ink">
          <Label>Ciclo não iniciado</Label>
          <p className="display mt-3 text-xl leading-snug">
            Ao iniciar, hoje vira o Dia 1 de 90.
          </p>
          <p className="mt-2 text-sm text-ink-soft">
            A data fica gravada e o contador passa a calcular sozinho semana e ciclo.
          </p>
          <button type="button" className="btn-solid mt-5" onClick={() => startCycle(dateKey(now))}>
            Iniciar ciclo
          </button>
        </Card>
      ) : (
        <>
          <Card className="border-ink">
            <div className="flex flex-wrap items-end gap-x-12 gap-y-6">
              <Stat value={`${cs.displayDay}`} label={`de ${TOTAL_DAYS} dias`} />
              <Stat value={`${cs.week}`} label={`de ${TOTAL_WEEKS} semanas`} />
              <Stat
                value={cs.cycle ? cs.cycle.id : '—'}
                label={cs.cycle ? `ciclo — ${cs.cycle.name}` : 'ciclo'}
                sub={`Início em ${formatShort(cs.start)}`}
              />
            </div>
            <ProgressBar value={cs.progress} max={1} className="mt-6" />
            {cs.finished ? (
              <p className="mt-3 text-sm text-ink-soft">
                Os 90 dias terminaram. Leia as anotações antes de abrir o próximo ciclo.
              </p>
            ) : null}
          </Card>

          <div className="grid gap-4 sm:grid-cols-3">
            {CYCLES.map((c) => {
              const active = cs.cycle?.id === c.id
              const past = cs.week > c.to
              return (
                <Card key={c.id} className={active ? 'border-ink' : ''}>
                  <div className="flex items-baseline justify-between">
                    <Label>Ciclo {c.id}</Label>
                    <span className="text-xs text-ink-soft">
                      sem. {c.from}–{c.to}
                    </span>
                  </div>
                  <p className="display mt-2 text-lg">{c.name}</p>
                  <ProgressBar
                    value={active ? cs.week - c.from + 1 : past ? 4 : 0}
                    max={4}
                    className="mt-3"
                  />
                  {active ? <p className="mt-4 text-sm leading-relaxed">{c.card}</p> : null}
                </Card>
              )
            })}
          </div>
        </>
      )}

      <Card className="bg-surface">
        <Label>Regra de decisão</Label>
        <p className="mt-2 text-sm text-ink-soft">
          Antes de matar ou dobrar um formato, cheque os três. Só troca de rota com três “sim”.
        </p>
        <ol className="mt-4 space-y-3">
          {DECISION_RULES.map((rule, i) => (
            <li key={rule} className="flex gap-3 text-[15px]">
              <span className="display text-ink-soft">{i + 1}</span>
              <span>{rule}</span>
            </li>
          ))}
        </ol>
      </Card>

      <Card>
        <Label>Anotações por semana</Label>
        <p className="mt-2 text-sm text-ink-soft">
          O que você observou. É daqui que sai a decisão do próximo ciclo.
        </p>
        <div className="mt-5 space-y-5">
          {Array.from({ length: TOTAL_WEEKS }, (_, i) => i + 1).map((week) => {
            const c = cycleOfWeek(week)
            const isCurrent = cs?.week === week
            const range = cs
              ? `${formatShort(addDays(cs.start, (week - 1) * 7))} – ${formatShort(
                  addDays(cs.start, week * 7 - 1)
                )}`
              : null
            return (
              <div key={week}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className={`text-sm ${isCurrent ? 'text-ink' : 'text-ink-soft'}`}>
                    Semana {week} · Ciclo {c.id}
                    {isCurrent ? ' · atual' : ''}
                  </span>
                  {range ? <span className="text-xs text-ink-soft">{range}</span> : null}
                </div>
                <textarea
                  rows="2"
                  className={`field mt-2 resize-y ${isCurrent ? 'border-ink' : ''}`}
                  value={state.cycleNotes[week] || ''}
                  onChange={(e) => setCycleNote(week, e.target.value)}
                  placeholder="O que observou nesta semana"
                  aria-label={`Anotações da semana ${week}`}
                />
              </div>
            )
          })}
        </div>
      </Card>

      <p className="text-xs text-ink-soft">
        6 e 10 posts são o mínimo pra ter <em>algum</em> sinal, não rigor estatístico. Conforme a
        audiência cresce, o sinal fica mais confiável.
      </p>
    </div>
  )
}
