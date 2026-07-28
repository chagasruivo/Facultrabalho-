// Cadência padrão da estratégia (volume mantido da v2). Índice 0 = segunda.

export const PILLARS = [
  { key: 'frase', emoji: '⚡', label: 'Frases 6s' },
  { key: 'fe', emoji: '✝️', label: 'Fé' },
  { key: 'ia', emoji: '🤖', label: 'IA na prática' },
  { key: 'building', emoji: '🔨', label: 'Building in public' },
  { key: 'noticias', emoji: '📰', label: 'Notícias' },
]

export const DEFAULT_WEEK = [
  { peca: '1 Reel 6s + 1 building in public', pilar: 'Frase + 🔨', zona: 'Topo + Meio' },
  { peca: '1 Reel 6s + 1 notícia comentada', pilar: 'Frase + 📰', zona: 'Topo + Meio' },
  { peca: '1 Reel médio "IA na prática"', pilar: '🤖', zona: 'Meio' },
  { peca: '1 Reel 6s + 1 fé & propósito', pilar: 'Frase + ✝️', zona: 'Topo' },
  { peca: '1 building in public (número da semana)', pilar: '🔨', zona: 'Meio' },
  { peca: '1 Reel 6s ou repost do melhor', pilar: 'Frase', zona: 'Topo' },
  { peca: 'Descanso / planejar a semana (sprint)', pilar: '—', zona: '—' },
]

/** Slot efetivo do dia: override salvo da semana ou o padrão. */
export function slotFor(calendar, wKey, dayIdx) {
  const override = calendar?.[wKey]?.[dayIdx]
  return { ...DEFAULT_WEEK[dayIdx], ...(override || {}) }
}

export function isRestDay(dayIdx) {
  return dayIdx === 6
}
