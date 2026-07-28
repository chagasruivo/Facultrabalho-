// Todas as datas são tratadas em fuso local. Nunca usar toISOString() para
// gerar a chave do dia — ele converte pra UTC e vira o dia errado à noite.

export function dateKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function addDays(date, days) {
  const d = startOfDay(date)
  d.setDate(d.getDate() + days)
  return d
}

/** Dias inteiros de `from` até `to` (positivo se `to` é depois). */
export function diffDays(from, to) {
  const MS = 86400000
  return Math.round((startOfDay(to) - startOfDay(from)) / MS)
}

/** 0 = segunda … 6 = domingo (a semana do calendário editorial). */
export function weekdayIndex(date) {
  return (date.getDay() + 6) % 7
}

/** Segunda-feira da semana da data. */
export function startOfWeek(date) {
  return addDays(date, -weekdayIndex(date))
}

/** Chave da semana = data ISO da segunda-feira. */
export function weekKey(date) {
  return dateKey(startOfWeek(date))
}

export function daysOfWeek(mondayDate) {
  return Array.from({ length: 7 }, (_, i) => addDays(mondayDate, i))
}

export const WEEKDAY_LABELS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']

export function formatLong(date) {
  return date.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

export function formatShort(date) {
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

export function formatRange(monday) {
  const sunday = addDays(monday, 6)
  return `${formatShort(monday)} – ${formatShort(sunday)}`
}
