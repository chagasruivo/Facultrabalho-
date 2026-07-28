// A Ampulheta: Comunidade (topo) → Venda (meio, o gargalo) → Alcance (base),
// que retroalimenta o topo.
export default function Hourglass() {
  return (
    <svg
      viewBox="0 0 320 300"
      className="mx-auto h-auto w-full max-w-[320px]"
      role="img"
      aria-label="Ampulheta: comunidade no topo, venda no meio, alcance retroalimentado na base"
    >
      {/* topo — comunidade */}
      <path d="M60 20 L260 20 L172 145 L148 145 Z" fill="#0A0A0A" />
      {/* base — alcance */}
      <path d="M148 155 L172 155 L260 280 L60 280 Z" fill="#FAFAFA" stroke="#0A0A0A" />

      <text x="160" y="62" textAnchor="middle" fontSize="13" fill="#FFFFFF" letterSpacing="1.5">
        COMUNIDADE
      </text>
      <text x="160" y="82" textAnchor="middle" fontSize="10" fill="#E8E8E8">
        topo · atrai e aquece
      </text>

      <text x="160" y="256" textAnchor="middle" fontSize="13" fill="#0A0A0A" letterSpacing="1.5">
        ALCANCE
      </text>
      <text x="160" y="272" textAnchor="middle" fontSize="10" fill="#4A4A4A">
        base · retroalimenta o topo
      </text>

      {/* gargalo — venda */}
      <circle cx="160" cy="150" r="7" fill="#0A0A0A" />
      <line x1="176" y1="150" x2="248" y2="150" stroke="#0A0A0A" strokeWidth="0.75" />
      <text x="252" y="147" fontSize="11" fill="#0A0A0A">
        VENDA
      </text>
      <text x="252" y="161" fontSize="9" fill="#4A4A4A">
        meio · social selling
      </text>

      {/* retroalimentação */}
      <path
        d="M46 272 C14 240 14 60 46 28"
        fill="none"
        stroke="#0A0A0A"
        strokeWidth="0.75"
        strokeDasharray="3 3"
      />
      <path d="M46 28 l-2 9 l8 -4 z" fill="#0A0A0A" />
    </svg>
  )
}
