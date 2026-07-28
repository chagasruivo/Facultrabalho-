import { Card, CheckItem, Label, ProgressBar, Stepper } from '../components/ui'
import { isRestDay, slotFor } from '../lib/calendar'
import { cycleState } from '../lib/cycle'
import { dateKey, formatLong, weekKey, weekdayIndex, WEEKDAY_LABELS } from '../lib/date'
import { BOOLEAN_KPIS, NUMERIC_KPI, completedCount, getDay } from '../lib/kpis'
import { useStore } from '../lib/store'

export default function Home({ now, onGoTo }) {
  const { state, toggleKpi, setDirects } = useStore()
  const key = dateKey(now)
  const day = getDay(state.daily, key)
  const done = completedCount(day)

  const cs = cycleState(state.cycleStartDate, now)
  const dayIdx = weekdayIndex(now)
  const slot = slotFor(state.calendar, weekKey(now), dayIdx)
  const rest = isRestDay(dayIdx)

  // "O dia acabou" = a partir das 20h. Antes disso não há o que cobrar.
  const lateInDay = now.getHours() >= 20
  const missedPost = lateInDay && !day.postou && !rest

  return (
    <div className="space-y-6">
      <header>
        <Label>Hoje</Label>
        <h1 className="display mt-2 text-3xl leading-tight first-letter:uppercase sm:text-4xl">
          {formatLong(now)}
        </h1>
        <p className="mt-2 text-sm text-ink-soft">
          {cs ? (
            <>
              Dia {cs.displayDay} · Semana {cs.week}
              {cs.cycle ? ` · Ciclo ${cs.cycle.id} — ${cs.cycle.name}` : ''}
              {cs.finished ? ' · ciclo concluído' : ''}
            </>
          ) : (
            <>
              Ciclo não iniciado.{' '}
              <button
                type="button"
                onClick={() => onGoTo('ciclo')}
                className="underline underline-offset-4"
              >
                Iniciar em Ciclo de teste
              </button>
              .
            </>
          )}
        </p>
      </header>

      <Card>
        <Label>A peça de hoje · {WEEKDAY_LABELS[dayIdx]}</Label>
        <p className="display mt-2 text-xl leading-snug">{slot.peca}</p>
        <p className="mt-2 text-sm text-ink-soft">
          {slot.pilar} · {slot.zona}
        </p>
        <button
          type="button"
          onClick={() => onGoTo('calendario')}
          className="mt-4 text-xs text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          ver a semana no calendário
        </button>
      </Card>

      <Card>
        <div className="flex items-baseline justify-between">
          <Label>Obrigações do dia</Label>
          <span className="text-sm tabular-nums text-ink-soft">{done} de 6</span>
        </div>
        <ProgressBar value={done} max={6} className="mt-3" />

        <div className="mt-2">
          {BOOLEAN_KPIS.map((kpi) => (
            <CheckItem
              key={kpi.id}
              checked={day[kpi.id]}
              onChange={() => toggleKpi(key, kpi.id)}
              label={kpi.label}
              hint={kpi.hint}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
          <div>
            <p className="text-[15px]">{NUMERIC_KPI.label} hoje</p>
            <p className="mt-1 text-xs text-ink-soft">{NUMERIC_KPI.hint}</p>
          </div>
          <Stepper value={day.directsAbertos} onChange={(v) => setDirects(key, v)} />
        </div>

        {missedPost ? (
          <p className="mt-6 border-t border-line pt-4 text-sm text-ink-soft">Faltou postar hoje.</p>
        ) : null}
        {rest ? (
          <p className="mt-6 border-t border-line pt-4 text-sm text-ink-soft">
            Domingo: descanso e planejamento da semana. Nada a postar.
          </p>
        ) : null}
      </Card>
    </div>
  )
}
