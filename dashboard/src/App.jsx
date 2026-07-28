import { useEffect, useState } from 'react'
import Calendario from './tabs/Calendario'
import Ciclo from './tabs/Ciclo'
import Estrategia from './tabs/Estrategia'
import Home from './tabs/Home'
import Iasmyn from './tabs/Iasmyn'
import Performance from './tabs/Performance'
import { useStore } from './lib/store'

const TABS = [
  { id: 'home', num: '01', label: 'Home' },
  { id: 'performance', num: '02', label: 'Performance' },
  { id: 'calendario', num: '03', label: 'Calendário' },
  { id: 'estrategia', num: '04', label: 'Estratégia' },
  { id: 'iasmyn', num: '05', label: 'Canal Iasmyn' },
  { id: 'ciclo', num: '06', label: 'Ciclo de teste' },
]

const VALID = new Set(TABS.map((t) => t.id))

function initialTab() {
  if (typeof window === 'undefined') return 'home'
  const hash = window.location.hash.replace('#', '')
  return VALID.has(hash) ? hash : 'home'
}

export default function App() {
  const { resetAll } = useStore()
  const [tab, setTab] = useState(initialTab)
  const [confirming, setConfirming] = useState(false)
  const [now, setNow] = useState(() => new Date())

  // Relógio: mantém data do dia, virada de meia-noite e o aviso das 20h corretos
  // mesmo com a aba aberta o dia inteiro.
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const onHash = () => setTab(initialTab())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const goTo = (id) => {
    setTab(id)
    window.location.hash = id
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-center justify-between py-3">
            <span className="display text-base">SeuAgente · operação</span>
            <span className="label hidden sm:inline">fase zero — 1º cliente</span>
          </div>
          <nav aria-label="Abas" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <ul className="flex min-w-max gap-1 pb-2">
              {TABS.map((t) => {
                const active = tab === t.id
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => goTo(t.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-baseline gap-2 border px-3 py-2 text-sm transition-colors ${
                        active
                          ? 'border-ink bg-ink text-white'
                          : 'border-transparent text-ink-soft hover:border-line hover:text-ink'
                      }`}
                    >
                      <span className="text-[10px] tabular-nums opacity-70">{t.num}</span>
                      {t.label}
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {tab === 'home' ? <Home now={now} onGoTo={goTo} /> : null}
        {tab === 'performance' ? <Performance now={now} /> : null}
        {tab === 'calendario' ? <Calendario now={now} /> : null}
        {tab === 'estrategia' ? <Estrategia /> : null}
        {tab === 'iasmyn' ? <Iasmyn now={now} /> : null}
        {tab === 'ciclo' ? <Ciclo now={now} /> : null}
      </main>

      <footer className="mx-auto max-w-6xl border-t border-line px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-ink-soft">
            Dados salvos apenas neste navegador (localStorage). Sem backend.
          </p>
          {confirming ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-ink">
                Apagar tudo — dias marcados, registros da Ias, anotações e o início do ciclo?
              </span>
              <button
                type="button"
                className="btn-solid"
                onClick={() => {
                  resetAll()
                  setConfirming(false)
                }}
              >
                Apagar
              </button>
              <button type="button" className="btn" onClick={() => setConfirming(false)}>
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="text-xs text-ink-soft underline underline-offset-4 hover:text-ink"
            >
              resetar dados
            </button>
          )}
        </div>
      </footer>
    </div>
  )
}
