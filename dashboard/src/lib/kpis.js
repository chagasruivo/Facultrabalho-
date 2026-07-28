// A espinha dorsal: definida UMA vez, consumida pela Home e pela Performance.

export const BOOLEAN_KPIS = [
  {
    id: 'roteiro',
    label: 'Roteiro do dia',
    hint: 'Roteiro(s) do dia prontos (agente + revisão do Igor)',
  },
  { id: 'gravou', label: 'Gravou', hint: 'Gravou o conteúdo planejado do dia' },
  { id: 'editou', label: 'Editou', hint: 'Editou o que gravou' },
  { id: 'postou', label: 'Postou', hint: 'Publicou a(s) peça(s) do dia' },
  {
    id: 'engajou',
    label: 'Engajou',
    hint: 'Respondeu comentários/stories, esteve ativo (alimenta o inbound)',
  },
  {
    id: 'socialSelling',
    label: 'Social selling',
    hint: 'Puxou pelo menos 1 conversa a partir de interação de seguidor',
  },
]

export const NUMERIC_KPI = {
  id: 'directsAbertos',
  label: 'Directs qualificados abertos',
  hint: 'Quantas conversas de venda reais abriu no dia',
}

export const EMPTY_DAY = {
  roteiro: false,
  gravou: false,
  editou: false,
  postou: false,
  engajou: false,
  socialSelling: false,
  directsAbertos: 0,
}

/** Mínimo diário que sustenta o streak: postou + engajou. */
export const STREAK_RULE = ['postou', 'engajou']

export const DIRECTS_TARGET = { min: 10, max: 15 }

export function getDay(daily, key) {
  return { ...EMPTY_DAY, ...(daily?.[key] || {}) }
}

export function completedCount(day) {
  return BOOLEAN_KPIS.filter((k) => day[k.id]).length
}
