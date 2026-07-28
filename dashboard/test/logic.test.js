import assert from 'node:assert/strict'
import test from 'node:test'

import {
  addDays,
  dateKey,
  daysOfWeek,
  diffDays,
  parseKey,
  startOfWeek,
  weekKey,
  weekdayIndex,
} from '../src/lib/date.js'
import { CYCLES, cycleOfWeek, cycleState } from '../src/lib/cycle.js'
import { iasmynByWeek, lastWeeks, streak, totalIasmynLeads, weekSummary } from '../src/lib/analytics.js'
import { completedCount, getDay } from '../src/lib/kpis.js'
import { slotFor } from '../src/lib/calendar.js'

const day = (over = {}) => ({
  roteiro: false,
  gravou: false,
  editou: false,
  postou: false,
  engajou: false,
  socialSelling: false,
  directsAbertos: 0,
  ...over,
})

test('dateKey usa fuso local, não UTC', () => {
  // 23h local: toISOString() viraria o dia seguinte em qualquer fuso negativo.
  const late = new Date(2026, 6, 27, 23, 30)
  assert.equal(dateKey(late), '2026-07-27')
  const early = new Date(2026, 6, 27, 0, 15)
  assert.equal(dateKey(early), '2026-07-27')
})

test('parseKey e dateKey são inversos', () => {
  assert.equal(dateKey(parseKey('2026-01-01')), '2026-01-01')
  assert.equal(dateKey(parseKey('2026-12-31')), '2026-12-31')
})

test('weekdayIndex: segunda=0, domingo=6', () => {
  assert.equal(weekdayIndex(new Date(2026, 6, 27)), 0) // segunda
  assert.equal(weekdayIndex(new Date(2026, 7, 1)), 5) // sábado
  assert.equal(weekdayIndex(new Date(2026, 7, 2)), 6) // domingo
})

test('startOfWeek volta pra segunda, inclusive no domingo e cruzando o mês', () => {
  assert.equal(dateKey(startOfWeek(new Date(2026, 7, 2))), '2026-07-27') // domingo
  assert.equal(dateKey(startOfWeek(new Date(2026, 7, 1))), '2026-07-27') // sábado
  assert.equal(dateKey(startOfWeek(new Date(2026, 6, 27))), '2026-07-27') // a própria segunda
  assert.equal(weekKey(new Date(2026, 0, 1)), '2025-12-29') // vira o ano
})

test('daysOfWeek entrega seg→dom', () => {
  const days = daysOfWeek(parseKey('2026-07-27')).map(dateKey)
  assert.deepEqual(days, [
    '2026-07-27',
    '2026-07-28',
    '2026-07-29',
    '2026-07-30',
    '2026-07-31',
    '2026-08-01',
    '2026-08-02',
  ])
})

test('diffDays ignora hora do dia', () => {
  assert.equal(diffDays(new Date(2026, 6, 27, 23, 0), new Date(2026, 6, 28, 1, 0)), 1)
  assert.equal(diffDays(new Date(2026, 6, 27), new Date(2026, 6, 27)), 0)
  assert.equal(diffDays(new Date(2026, 6, 28), new Date(2026, 6, 27)), -1)
})

test('cycleState: dia 1 é o dia do clique', () => {
  const cs = cycleState('2026-07-27', new Date(2026, 6, 27, 22, 0))
  assert.equal(cs.day, 1)
  assert.equal(cs.week, 1)
  assert.equal(cs.cycle.id, 'A')
  assert.equal(cs.finished, false)
})

test('cycleState: fronteiras de semana e de ciclo', () => {
  const at = (d) => cycleState('2026-07-27', addDays(parseKey('2026-07-27'), d - 1))
  assert.equal(at(7).week, 1)
  assert.equal(at(8).week, 2)
  assert.equal(at(28).week, 4)
  assert.equal(at(28).cycle.id, 'A')
  assert.equal(at(29).week, 5)
  assert.equal(at(29).cycle.id, 'B')
  assert.equal(at(57).cycle.id, 'C')
  assert.equal(at(84).week, 12)
  assert.equal(at(84).cycle.id, 'C')
})

test('cycleState: depois do dia 90 marca concluído e trava a exibição', () => {
  const cs = cycleState('2026-07-27', addDays(parseKey('2026-07-27'), 95))
  assert.equal(cs.finished, true)
  assert.equal(cs.displayDay, 90)
  assert.equal(cs.week, 12)
  assert.equal(cs.progress, 1)
})

test('cycleState: sem data de início retorna null; data futura não vira dia negativo', () => {
  assert.equal(cycleState(null), null)
  const cs = cycleState('2026-07-27', new Date(2026, 6, 20))
  assert.equal(cs.day, 1)
})

test('cycleOfWeek cobre 1..12 sem buraco', () => {
  for (let w = 1; w <= 12; w += 1) assert.ok(cycleOfWeek(w), `semana ${w} sem ciclo`)
  assert.deepEqual(
    CYCLES.map((c) => [c.from, c.to]),
    [
      [1, 4],
      [5, 8],
      [9, 12],
    ]
  )
})

test('weekSummary: semana corrente usa dias corridos como denominador', () => {
  const daily = {
    '2026-07-27': day({ postou: true, engajou: true, directsAbertos: 3 }),
    '2026-07-28': day({ postou: true, directsAbertos: 2 }),
  }
  // quarta-feira: 3 dias corridos
  const s = weekSummary(daily, parseKey('2026-07-27'), new Date(2026, 6, 29, 10, 0))
  assert.equal(s.denominator, 3)
  assert.equal(s.isCurrent, true)
  const postou = s.kpis.find((k) => k.id === 'postou')
  assert.equal(postou.done, 2)
  assert.equal(postou.pct, 67)
  assert.equal(s.directs, 5)
})

test('weekSummary: semana passada usa os 7 dias', () => {
  const daily = { '2026-07-20': day({ postou: true }) }
  const s = weekSummary(daily, parseKey('2026-07-20'), new Date(2026, 6, 29))
  assert.equal(s.denominator, 7)
  assert.equal(s.isCurrent, false)
  assert.equal(s.kpis.find((k) => k.id === 'postou').pct, 14)
})

test('weekSummary: semana futura não inventa percentual', () => {
  const s = weekSummary({}, parseKey('2026-08-10'), new Date(2026, 6, 29))
  assert.equal(s.isFuture, true)
  assert.equal(s.directs, 0)
  assert.ok(s.kpis.every((k) => k.pct === 0))
})

test('lastWeeks devolve N semanas terminando na atual', () => {
  const weeks = lastWeeks({}, 8, new Date(2026, 6, 29))
  assert.equal(weeks.length, 8)
  assert.equal(dateKey(weeks[7].monday), '2026-07-27')
  assert.equal(dateKey(weeks[0].monday), '2026-06-08')
})

test('streak conta dias seguidos com postou + engajou', () => {
  const today = new Date(2026, 6, 29, 12, 0)
  const daily = {
    '2026-07-27': day({ postou: true, engajou: true }),
    '2026-07-28': day({ postou: true, engajou: true }),
    '2026-07-29': day({ postou: true, engajou: true }),
  }
  assert.equal(streak(daily, today), 3)
})

test('streak: hoje ainda em aberto não zera o acumulado de ontem', () => {
  const today = new Date(2026, 6, 29, 9, 0)
  const daily = {
    '2026-07-27': day({ postou: true, engajou: true }),
    '2026-07-28': day({ postou: true, engajou: true }),
  }
  assert.equal(streak(daily, today), 2)
})

test('streak: buraco no meio interrompe', () => {
  const today = new Date(2026, 6, 29, 21, 0)
  const daily = {
    '2026-07-26': day({ postou: true, engajou: true }),
    '2026-07-27': day({ postou: true, engajou: false }),
    '2026-07-28': day({ postou: true, engajou: true }),
    '2026-07-29': day({ postou: true, engajou: true }),
  }
  assert.equal(streak(daily, today), 2)
})

test('streak: base vazia não trava em laço infinito', () => {
  assert.equal(streak({}, new Date(2026, 6, 29)), 0)
})

test('iasmynByWeek agrupa por segunda e soma leads', () => {
  const records = [
    { data: '2026-07-27', leadsRecebidos: 2 },
    { data: '2026-08-02', leadsRecebidos: 3 }, // domingo da mesma semana
    { data: '2026-07-20', leadsRecebidos: 1 },
    { data: '2020-01-01', leadsRecebidos: 99 }, // fora da janela: ignorado no gráfico
    { data: '', leadsRecebidos: 5 }, // registro sujo
  ]
  const buckets = iasmynByWeek(records, 8, new Date(2026, 6, 29))
  const current = buckets[buckets.length - 1]
  assert.equal(dateKey(current.monday), '2026-07-27')
  assert.equal(current.leads, 5)
  assert.equal(current.posts, 2)
  assert.equal(buckets[buckets.length - 2].leads, 1)
  assert.equal(totalIasmynLeads(records), 110)
})

test('getDay preenche defaults pra dia inexistente', () => {
  const d = getDay({}, '2026-07-27')
  assert.equal(d.postou, false)
  assert.equal(d.directsAbertos, 0)
  assert.equal(completedCount(d), 0)
  assert.equal(completedCount(day({ postou: true, engajou: true })), 2)
})

test('slotFor cai no padrão e aceita override parcial', () => {
  assert.equal(slotFor({}, '2026-07-27', 2).peca, '1 Reel médio "IA na prática"')
  const custom = slotFor({ '2026-07-27': { 2: { peca: 'Outro tema' } } }, '2026-07-27', 2)
  assert.equal(custom.peca, 'Outro tema')
  assert.equal(custom.zona, 'Meio') // resto do padrão preservado
})
