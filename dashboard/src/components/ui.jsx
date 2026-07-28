export function Card({ children, className = '' }) {
  return <div className={`border border-line bg-white p-5 sm:p-6 ${className}`}>{children}</div>
}

export function SectionTitle({ children, caption }) {
  return (
    <div className="mb-4">
      <h2 className="display text-xl sm:text-2xl">{children}</h2>
      {caption ? <p className="mt-1 text-sm text-ink-soft">{caption}</p> : null}
    </div>
  )
}

export function Label({ children, className = '' }) {
  return <span className={`label ${className}`}>{children}</span>
}

export function ProgressBar({ value, max = 1, className = '' }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div
      className={`h-[3px] w-full bg-line ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full bg-ink transition-[width] duration-300" style={{ width: `${pct}%` }} />
    </div>
  )
}

export function CheckItem({ checked, onChange, label, hint }) {
  return (
    <button
      type="button"
      onClick={onChange}
      aria-pressed={checked}
      className="flex w-full items-center gap-4 border-b border-line py-4 text-left transition-colors hover:bg-surface"
    >
      <span
        aria-hidden="true"
        className={`flex h-7 w-7 shrink-0 items-center justify-center border transition-colors ${
          checked ? 'border-ink bg-ink' : 'border-line bg-white'
        }`}
      >
        {checked ? (
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="#fff" strokeWidth="1.6">
            <path d="M3 8.5l3.2 3.2L13 5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : null}
      </span>
      <span className="min-w-0">
        <span
          className={`block text-[15px] leading-tight ${checked ? 'text-ink-soft line-through' : 'text-ink'}`}
        >
          {label}
        </span>
        {hint ? <span className="mt-1 block text-xs text-ink-soft">{hint}</span> : null}
      </span>
    </button>
  )
}

export function Stepper({ value, onChange, min = 0, max = 999 }) {
  const clamp = (v) => Math.max(min, Math.min(max, v))
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => onChange(clamp(value - 1))}
        aria-label="Diminuir"
        className="flex h-11 w-11 items-center justify-center border border-line text-lg transition-colors hover:border-ink"
      >
        −
      </button>
      <input
        type="number"
        inputMode="numeric"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(clamp(Math.floor(Number(e.target.value) || 0)))}
        className="display h-11 w-20 border border-line text-center text-2xl outline-none focus:border-ink"
        aria-label="Directs qualificados abertos hoje"
      />
      <button
        type="button"
        onClick={() => onChange(clamp(value + 1))}
        aria-label="Aumentar"
        className="flex h-11 w-11 items-center justify-center border border-line text-lg transition-colors hover:border-ink"
      >
        +
      </button>
    </div>
  )
}

export function Stat({ value, label, sub }) {
  return (
    <div>
      <div className="display text-4xl leading-none sm:text-5xl">{value}</div>
      <div className="label mt-2">{label}</div>
      {sub ? <div className="mt-1 text-xs text-ink-soft">{sub}</div> : null}
    </div>
  )
}

export function Empty({ children }) {
  return <p className="border border-dashed border-line px-4 py-6 text-sm text-ink-soft">{children}</p>
}
