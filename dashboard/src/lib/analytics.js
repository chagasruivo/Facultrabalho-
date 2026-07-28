import { addDays, dateKey, daysOfWeek, diffDays, startOfDay, startOfWeek } from './date.js'
import { BOOLEAN_KPIS, STREAK_RULE, getDay } from './kpis.js'

/**
 * Resumo de uma semana (segunda→domingo).
 * Na semana corrente o denominador são os dias já corridos — contar dias que
 * ainda não aconteceram como "não feito" seria mentira estatística.
 */
export function weekSummary(daily, monday, today = new Date()) {
  const days = daysOfWeek(monday)
  const elapsed = Math.min(7, Math.max(0, diffDays(monday, today) + 1))
  const denominator = elapsed > 0 && elapsed < 7 ? elapsed : 7
  const isCurrent = elapsed > 0 && elapsed < 7
  const isFuture = elapsed <= 0

  const kpis = BOOLEAN_KPIS.map((kpi) => {
    const done = days
      .slice(0, denominator)
      .filter((d) => getDay(daily, dateKey(d))[kpi.id]).length
    return {
      ...kpi,
      done,
      total: denominator,
      pct: denominator ? Math.round((done / denominator) * 100) : 0,
    }
  })

  const directs = days.reduce((sum, d) => sum + getDay(daily, dateKey(d)).directsAbertos, 0)

  return { monday, days, kpis, directs, denominator, isCurrent, isFuture }
}

/** Últimas `count` semanas, da mais antiga pra mais recente (inclui a atual). */
export function lastWeeks(daily, count, today = new Date()) {
  const currentMonday = startOfWeek(today)
  return Array.from({ length: count }, (_, i) =>
    weekSummary(daily, addDays(currentMonday, (i - (count - 1)) * 7), today)
  )
}

/** Dias seguidos batendo o mínimo (postou + engajou). */
export function streak(daily, today = new Date()) {
  const meets = (date) => {
    const day = getDay(daily, dateKey(date))
    return STREAK_RULE.every((id) => day[id])
  }

  let cursor = startOfDay(today)
  // O dia de hoje ainda está em aberto: se não bateu, o streak conta até ontem.
  if (!meets(cursor)) cursor = addDays(cursor, -1)

  let count = 0
  while (count < 365 && meets(cursor)) {
    count += 1
    cursor = addDays(cursor, -1)
  }
  return count
}

/** Total de dias com qualquer registro — usado pra saber se já há dado suficiente. */
export function daysWithData(daily) {
  return Object.values(daily || {}).filter((d) =>
    BOOLEAN_KPIS.some((k) => d[k.id]) || (d.directsAbertos || 0) > 0
  ).length
}

export function totalDirects(daily) {
  return Object.values(daily || {}).reduce((sum, d) => sum + (Number(d.directsAbertos) || 0), 0)
}

/** Leads da Ias agrupados por semana (segunda ISO). */
export function iasmynByWeek(records, weeksBack = 8, today = new Date()) {
  const currentMonday = startOfWeek(today)
  const buckets = Array.from({ length: weeksBack }, (_, i) => {
    const monday = addDays(currentMonday, (i - (weeksBack - 1)) * 7)
    return { monday, key: dateKey(monday), leads: 0, posts: 0 }
  })
  const index = new Map(buckets.map((b) => [b.key, b]))

  for (const r of records || []) {
    if (!r?.data) continue
    const [y, m, d] = r.data.split('-').map(Number)
    if (!y || !m || !d) continue
    const key = dateKey(startOfWeek(new Date(y, m - 1, d)))
    const bucket = index.get(key)
    if (bucket) {
      bucket.leads += Number(r.leadsRecebidos) || 0
      bucket.posts += 1
    }
  }
  return buckets
}

export function totalIasmynLeads(records) {
  return (records || []).reduce((sum, r) => sum + (Number(r.leadsRecebidos) || 0), 0)
}
