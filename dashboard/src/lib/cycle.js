import { diffDays, parseKey } from './date.js'

export const TOTAL_DAYS = 90
export const TOTAL_WEEKS = 12

export const CYCLES = [
  {
    id: 'A',
    name: 'Fundação',
    from: 1,
    to: 4,
    card: 'Rode a cadência cheia e só acumule dados. Não decida nada ainda. No fim, você terá ~6–10 repetições de cada formato pra comparar.',
  },
  {
    id: 'B',
    name: 'Leitura + 1 teste',
    from: 5,
    to: 8,
    card: 'Leia o acumulado. Veja qual formato puxa mais salvamento/compartilhamento e mais direct. Escolha UM teste novo (o 20%) e rode ~6x. Um teste por vez.',
  },
  {
    id: 'C',
    name: 'Otimização',
    from: 9,
    to: 12,
    card: 'Pegue o que mais performou e refaça melhor (o 10%). Dobre no vencedor. Aposente com calma o que teve ~10 repetições e não puxou nada.',
  },
]

export function cycleOfWeek(week) {
  return CYCLES.find((c) => week >= c.from && week <= c.to) || null
}

/**
 * Estado do ciclo a partir da data de início.
 * Dia 1 = o próprio dia em que o Igor clicou "Iniciar ciclo".
 * Retorna null se o ciclo ainda não começou.
 */
export function cycleState(cycleStartDate, now = new Date()) {
  if (!cycleStartDate) return null
  const start = parseKey(cycleStartDate)
  const rawDay = diffDays(start, now) + 1
  const day = Math.max(1, rawDay)
  const week = Math.min(TOTAL_WEEKS, Math.max(1, Math.ceil(day / 7)))
  const finished = day > TOTAL_DAYS
  return {
    start,
    day,
    // Depois do dia 90 o contador para de subir na exibição.
    displayDay: Math.min(day, TOTAL_DAYS),
    week,
    finished,
    cycle: cycleOfWeek(week),
    progress: Math.min(1, day / TOTAL_DAYS),
  }
}

export const DECISION_RULES = [
  'Tem ≥6 repetições desse formato?',
  'Está julgando por salvamento / compartilhamento / direct — não por view?',
  'O padrão se manteve por 2–3 semanas?',
]
