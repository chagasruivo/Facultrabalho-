import { useState } from 'react'
import { Card, Label, SectionTitle } from '../components/ui'
import { DEFAULT_WEEK, PILLARS, slotFor } from '../lib/calendar'
import {
  addDays,
  dateKey,
  daysOfWeek,
  formatRange,
  formatShort,
  startOfWeek,
  WEEKDAY_LABELS,
  weekKey,
} from '../lib/date'
import { getDay } from '../lib/kpis'
import { useStore } from '../lib/store'

export default function Calendario({ now }) {
  const { state, setSlot, resetSlot } = useStore()
  const [offset, setOffset] = useState(0)
  const [editing, setEditing] = useState(null)

  const monday = addDays(startOfWeek(now), offset * 7)
  const wKey = weekKey(monday)
  const days = daysOfWeek(monday)
  const todayKey = dateKey(now)

  return (
    <div className="space-y-6">
      <SectionTitle caption="O plano da semana. A Home lê daqui pra dizer a peça do dia.">
        Calendário editorial
      </SectionTitle>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <Label>Semana</Label>
          <p className="display mt-1 text-xl">{formatRange(monday)}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn" onClick={() => setOffset((o) => o - 1)}>
            ← anterior
          </button>
          <button type="button" className="btn" onClick={() => setOffset(0)} disabled={offset === 0}>
            hoje
          </button>
          <button type="button" className="btn" onClick={() => setOffset((o) => o + 1)}>
            próxima →
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {days.map((date, i) => {
          const slot = slotFor(state.calendar, wKey, i)
          const key = dateKey(date)
          const day = getDay(state.daily, key)
          const isToday = key === todayKey
          const isPast = key < todayKey
          const custom = Boolean(state.calendar?.[wKey]?.[i])
          const isEditing = editing === i

          return (
            <Card key={key} className={isToday ? 'border-ink' : ''}>
              <div className="flex items-baseline justify-between">
                <Label>
                  {WEEKDAY_LABELS[i]} · {formatShort(date)}
                </Label>
                {i === 6 ? null : day.postou ? (
                  <span className="text-xs text-ink">✓ postado</span>
                ) : isPast ? (
                  <span className="text-xs text-ink-soft">— não postado</span>
                ) : (
                  <span className="text-xs text-ink-soft">pendente</span>
                )}
              </div>

              {isEditing ? (
                <div className="mt-3 space-y-2">
                  <input
                    className="field"
                    value={slot.peca}
                    onChange={(e) => setSlot(wKey, i, { peca: e.target.value })}
                    placeholder="Peça"
                    aria-label="Peça"
                  />
                  <div className="flex gap-2">
                    <input
                      className="field"
                      value={slot.pilar}
                      onChange={(e) => setSlot(wKey, i, { pilar: e.target.value })}
                      placeholder="Pilar"
                      aria-label="Pilar"
                    />
                    <input
                      className="field"
                      value={slot.zona}
                      onChange={(e) => setSlot(wKey, i, { zona: e.target.value })}
                      placeholder="Zona"
                      aria-label="Zona"
                    />
                  </div>
                  <div className="flex items-center gap-4 pt-1">
                    <button
                      type="button"
                      className="text-xs underline underline-offset-4"
                      onClick={() => setEditing(null)}
                    >
                      concluir
                    </button>
                    {custom ? (
                      <button
                        type="button"
                        className="text-xs text-ink-soft underline underline-offset-4 hover:text-ink"
                        onClick={() => resetSlot(wKey, i)}
                      >
                        restaurar padrão
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : (
                <>
                  <p className="mt-3 text-[15px] leading-snug">{slot.peca}</p>
                  <p className="mt-2 text-xs text-ink-soft">
                    {slot.pilar} · {slot.zona}
                    {custom ? ' · editado' : ''}
                  </p>
                  <button
                    type="button"
                    className="mt-3 text-xs text-ink-soft underline underline-offset-4 hover:text-ink"
                    onClick={() => setEditing(i)}
                  >
                    editar
                  </button>
                </>
              )}
            </Card>
          )
        })}
      </div>

      <Card className="bg-surface">
        <Label>Legenda dos pilares</Label>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {PILLARS.map((p) => (
            <li key={p.key}>
              <span aria-hidden="true">{p.emoji}</span> {p.label}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-ink-soft">
          Padrão da cadência v2 — {DEFAULT_WEEK.length} slots por semana. O template é o ponto de
          partida; o ajuste por semana fica salvo.
        </p>
      </Card>
    </div>
  )
}
