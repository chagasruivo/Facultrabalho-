// Gráficos em SVG puro — preto sobre branco, sem dependência externa.

export function BarRow({ label, value, max = 100, right }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div className="py-2.5">
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-sm">{label}</span>
        <span className="text-sm tabular-nums text-ink-soft">{right}</span>
      </div>
      <div className="h-2 w-full bg-surface">
        <div className="h-full bg-ink" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

const W = 640
const H = 200
const PAD = { top: 18, right: 24, bottom: 30, left: 34 }
// Respiro nas pontas: sem isso o primeiro ponto encosta no rótulo do eixo
// e o último rótulo de data fica cortado na borda.
const INSET = 16

export function LineChart({ points, target, ariaLabel }) {
  const values = points.map((p) => p.value)
  const rawMax = Math.max(...values, target?.max || 0, 1)
  const yMax = Math.ceil(rawMax * 1.15)
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const plotW = innerW - INSET * 2

  const x = (i) =>
    PAD.left + INSET + (points.length === 1 ? plotW / 2 : (i / (points.length - 1)) * plotW)
  const y = (v) => PAD.top + innerH - (v / yMax) * innerH

  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(p.value)}`).join(' ')

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label={ariaLabel}
      preserveAspectRatio="xMidYMid meet"
    >
      {/* faixa de meta */}
      {target ? (
        <g>
          <rect
            x={PAD.left}
            y={y(target.max)}
            width={innerW}
            height={Math.max(0, y(target.min) - y(target.max))}
            fill="#FAFAFA"
          />
          <line
            x1={PAD.left}
            x2={W - PAD.right}
            y1={y(target.min)}
            y2={y(target.min)}
            stroke="#E8E8E8"
            strokeDasharray="3 3"
          />
          <line
            x1={PAD.left}
            x2={W - PAD.right}
            y1={y(target.max)}
            y2={y(target.max)}
            stroke="#E8E8E8"
            strokeDasharray="3 3"
          />
          <text x={W - PAD.right} y={y(target.max) - 5} textAnchor="end" fontSize="10" fill="#4A4A4A">
            meta {target.min}–{target.max}/semana
          </text>
        </g>
      ) : null}

      {/* eixo base */}
      <line
        x1={PAD.left}
        x2={W - PAD.right}
        y1={PAD.top + innerH}
        y2={PAD.top + innerH}
        stroke="#E8E8E8"
      />
      <text x={PAD.left - 6} y={PAD.top + 4} textAnchor="end" fontSize="10" fill="#4A4A4A">
        {yMax}
      </text>
      <text x={PAD.left - 6} y={PAD.top + innerH} textAnchor="end" fontSize="10" fill="#4A4A4A">
        0
      </text>

      <path d={path} fill="none" stroke="#0A0A0A" strokeWidth="1.5" />

      {points.map((p, i) => (
        <g key={p.label + i}>
          <circle cx={x(i)} cy={y(p.value)} r="3.5" fill="#0A0A0A" />
          <text x={x(i)} y={y(p.value) - 9} textAnchor="middle" fontSize="10" fill="#0A0A0A">
            {p.value}
          </text>
          <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="#4A4A4A">
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  )
}

export function ColumnChart({ points, ariaLabel }) {
  // Folga no topo pro rótulo do valor não sair do viewBox na barra mais alta.
  const yMax = Math.max(...points.map((p) => p.value), 1) * 1.18
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const slot = innerW / points.length
  const barW = Math.min(46, slot * 0.55)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label={ariaLabel}
      preserveAspectRatio="xMidYMid meet"
    >
      <line
        x1={PAD.left}
        x2={W - PAD.right}
        y1={PAD.top + innerH}
        y2={PAD.top + innerH}
        stroke="#E8E8E8"
      />
      {points.map((p, i) => {
        const h = (p.value / yMax) * innerH
        const cx = PAD.left + slot * i + slot / 2
        return (
          <g key={p.label + i}>
            <rect
              x={cx - barW / 2}
              y={PAD.top + innerH - h}
              width={barW}
              height={h}
              fill={p.value > 0 ? '#0A0A0A' : '#E8E8E8'}
            />
            <text
              x={cx}
              y={PAD.top + innerH - h - 6}
              textAnchor="middle"
              fontSize="10"
              fill="#0A0A0A"
            >
              {p.value}
            </text>
            <text x={cx} y={H - 8} textAnchor="middle" fontSize="10" fill="#4A4A4A">
              {p.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
