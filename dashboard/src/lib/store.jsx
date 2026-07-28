import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { EMPTY_DAY } from './kpis.js'

const STORAGE_KEY = 'seuagente_dashboard'

const INITIAL = {
  cycleStartDate: null, // "YYYY-MM-DD" gravada no clique de "Iniciar ciclo"
  daily: {}, // { "YYYY-MM-DD": { ...KPIs } }
  iasmyn: [], // [{ id, data, tipoPost, alcance, salvamentos, leadsRecebidos, obs }]
  cycleNotes: {}, // { "1": "texto da semana 1" }
  calendar: {}, // { "<segunda ISO>": { 0: { peca, pilar, zona } } }
}

function load() {
  if (typeof window === 'undefined') return INITIAL
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return INITIAL
    // Merge raso com os defaults: protege contra versões antigas do schema.
    return {
      ...INITIAL,
      ...parsed,
      daily: parsed.daily && typeof parsed.daily === 'object' ? parsed.daily : {},
      iasmyn: Array.isArray(parsed.iasmyn) ? parsed.iasmyn : [],
      cycleNotes:
        parsed.cycleNotes && typeof parsed.cycleNotes === 'object' ? parsed.cycleNotes : {},
      calendar: parsed.calendar && typeof parsed.calendar === 'object' ? parsed.calendar : {},
    }
  } catch {
    // localStorage corrompido ou bloqueado: começa limpo em vez de quebrar a app.
    return INITIAL
  }
}

function newId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [state, setState] = useState(load)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Modo privado / quota estourada: a sessão continua em memória.
    }
  }, [state])

  const toggleKpi = useCallback((dayKey, kpiId) => {
    setState((s) => {
      const day = { ...EMPTY_DAY, ...(s.daily[dayKey] || {}) }
      return {
        ...s,
        daily: { ...s.daily, [dayKey]: { ...day, [kpiId]: !day[kpiId] } },
      }
    })
  }, [])

  const setDirects = useCallback((dayKey, value) => {
    const safe = Math.max(0, Math.min(999, Math.floor(Number(value) || 0)))
    setState((s) => {
      const day = { ...EMPTY_DAY, ...(s.daily[dayKey] || {}) }
      return {
        ...s,
        daily: { ...s.daily, [dayKey]: { ...day, directsAbertos: safe } },
      }
    })
  }, [])

  const startCycle = useCallback((dayKey) => {
    setState((s) => (s.cycleStartDate ? s : { ...s, cycleStartDate: dayKey }))
  }, [])

  const setCycleNote = useCallback((week, text) => {
    setState((s) => ({ ...s, cycleNotes: { ...s.cycleNotes, [week]: text } }))
  }, [])

  const setSlot = useCallback((wKey, dayIdx, patch) => {
    setState((s) => {
      const week = s.calendar[wKey] || {}
      const slot = { ...(week[dayIdx] || {}), ...patch }
      return { ...s, calendar: { ...s.calendar, [wKey]: { ...week, [dayIdx]: slot } } }
    })
  }, [])

  const resetSlot = useCallback((wKey, dayIdx) => {
    setState((s) => {
      const week = { ...(s.calendar[wKey] || {}) }
      delete week[dayIdx]
      return { ...s, calendar: { ...s.calendar, [wKey]: week } }
    })
  }, [])

  const addIasmyn = useCallback((record) => {
    setState((s) => ({ ...s, iasmyn: [{ id: newId(), ...record }, ...s.iasmyn] }))
  }, [])

  const removeIasmyn = useCallback((id) => {
    setState((s) => ({ ...s, iasmyn: s.iasmyn.filter((r) => r.id !== id) }))
  }, [])

  const resetAll = useCallback(() => {
    setState(INITIAL)
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* nada a fazer */
    }
  }, [])

  const value = useMemo(
    () => ({
      state,
      toggleKpi,
      setDirects,
      startCycle,
      setCycleNote,
      setSlot,
      resetSlot,
      addIasmyn,
      removeIasmyn,
      resetAll,
    }),
    [
      state,
      toggleKpi,
      setDirects,
      startCycle,
      setCycleNote,
      setSlot,
      resetSlot,
      addIasmyn,
      removeIasmyn,
      resetAll,
    ]
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore precisa estar dentro de <StoreProvider>')
  return ctx
}

export { STORAGE_KEY }
