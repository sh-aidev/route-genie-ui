const NW = 168   // node width
const NH = 68    // node height
const HG = 18    // horizontal gap between sibling nodes
const VG = 80    // vertical gap between phases
const PAD = 44   // canvas padding
const PILL_H = 34
const PILL_W = 110

const TOOL_META = {
  get_location_details:            { label: 'Location Details',  emoji: '📍' },
  get_weather:                     { label: 'Weather',           emoji: '🌤️' },
  get_nearest_airport_origin:      { label: 'Origin Airport',    emoji: '🛫' },
  get_nearest_airport_destination: { label: 'Dest. Airport',     emoji: '🛬' },
  get_all_flights:                 { label: 'Flights',           emoji: '✈️' },
  get_google_hotels:               { label: 'Hotels (Google)',   emoji: '🏨' },
  get_rapidapi_hotels:             { label: 'Hotels (Booking)',  emoji: '🏩' },
  create_itinerary:                { label: 'AI Itinerary',      emoji: '🧞' },
}

const STATUS_STYLE = {
  success: { fill: '#f0fdf4', stroke: '#4ade80', label: '#166534', badge: '#22c55e', icon: '✓' },
  error:   { fill: '#fef2f2', stroke: '#f87171', label: '#991b1b', badge: '#ef4444', icon: '✕' },
  skipped: { fill: '#fffbeb', stroke: '#fbbf24', label: '#92400e', badge: '#f59e0b', icon: '⊘' },
  default: { fill: '#f8fafc', stroke: '#cbd5e1', label: '#475569', badge: '#94a3b8', icon: '…' },
}

function fmtMs(ms) {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms)}ms`
}

// ── SVG primitives ────────────────────────────────────────────────────────────

function Arrow({ x1, y1, x2, y2 }) {
  return (
    <line
      x1={x1} y1={y1} x2={x2} y2={y2}
      stroke="#94a3b8" strokeWidth={1.5}
      markerEnd="url(#arrowhead)"
    />
  )
}

function Line({ x1, y1, x2, y2 }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#94a3b8" strokeWidth={1.5} />
}

function Pill({ cx, cy, label, done }) {
  const w = PILL_W, h = PILL_H, r = h / 2
  return (
    <g>
      <rect
        x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={r} ry={r}
        fill={done ? '#f0fdf4'  : '#1e293b'}
        stroke={done ? '#4ade80' : '#334155'}
        strokeWidth={1.5}
      />
      <text
        x={cx} y={cy + 1}
        textAnchor="middle" dominantBaseline="middle"
        fontSize={12} fontWeight="600"
        fill={done ? '#166534' : '#f1f5f9'}
        fontFamily="system-ui, sans-serif"
      >
        {label}
      </text>
    </g>
  )
}

function ToolNode({ node }) {
  const meta  = TOOL_META[node.tool] || { label: node.tool, emoji: '🔧' }
  const style = STATUS_STYLE[node.status] || STATUS_STYLE.default
  const { x, y } = node
  const r = 10

  return (
    <g>
      {/* Shadow */}
      <rect x={x + 2} y={y + 3} width={NW} height={NH} rx={r} fill="rgba(0,0,0,0.06)" />
      {/* Box */}
      <rect
        x={x} y={y} width={NW} height={NH} rx={r}
        fill={style.fill} stroke={style.stroke} strokeWidth={1.5}
      />
      {/* Status badge (top-right dot) */}
      <circle cx={x + NW - 12} cy={y + 12} r={5} fill={style.badge} />

      {/* Emoji */}
      <text x={x + 16} y={y + NH / 2 - 2} dominantBaseline="middle" fontSize={18} fontFamily="Apple Color Emoji, Segoe UI Emoji, sans-serif">
        {meta.emoji}
      </text>

      {/* Label */}
      <text
        x={x + 38} y={y + NH / 2 - 9}
        fontSize={11} fontWeight="600" fill={style.label}
        fontFamily="system-ui, sans-serif"
      >
        {meta.label}
      </text>

      {/* Duration */}
      <text
        x={x + 38} y={y + NH / 2 + 8}
        fontSize={10} fill="#94a3b8"
        fontFamily="system-ui, sans-serif"
      >
        {fmtMs(node.duration_ms)}
      </text>
    </g>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function FlowDiagram({ metadata }) {
  // Group by phase, maintain order
  const phaseMap = {}
  for (const m of metadata) {
    if (!phaseMap[m.phase]) phaseMap[m.phase] = []
    phaseMap[m.phase].push(m)
  }
  const phases = Object.values(phaseMap).sort((a, b) => a[0].phase - b[0].phase)

  // Canvas width from widest phase
  const maxN  = Math.max(...phases.map(p => p.length))
  const W     = maxN * (NW + HG) - HG + PAD * 2
  const CX    = W / 2

  // Y positions: top edge of each phase row
  const rowY = []
  {
    let y = PAD + PILL_H + VG
    for (const _ of phases) { rowY.push(y); y += NH + VG }
  }
  const H = rowY[rowY.length - 1] + NH + VG + PILL_H + PAD

  // Node positions per phase
  const layouts = phases.map((tools, pi) => {
    const n    = tools.length
    const rowW = n * NW + (n - 1) * HG
    const sx   = CX - rowW / 2
    return tools.map((t, i) => ({ ...t, x: sx + i * (NW + HG), y: rowY[pi] }))
  })

  // The horizontal connector bar between phase pi and pi+1 sits at:
  const barY = (pi) => rowY[pi] + NH + VG / 2

  // ── Render ──────────────────────────────────────────────────────────────────

  const startPillY = PAD + PILL_H / 2
  const endPillY   = H - PAD - PILL_H / 2

  return (
    <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
      <svg
        width={W} height={H}
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block' }}
      >
        <defs>
          <marker id="arrowhead" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
            <polygon points="0 0, 9 3.5, 0 7" fill="#94a3b8" />
          </marker>
        </defs>

        {/* ── START pill ── */}
        <Pill cx={CX} cy={startPillY} label="▶  START" />

        {layouts.map((nodes, pi) => {
          const isParallel = nodes.length > 1
          const leftX  = nodes[0].x + NW / 2
          const rightX = nodes[nodes.length - 1].x + NW / 2
          const BY     = barY(pi)

          // Top entry: where line comes from
          const entryY = pi === 0 ? startPillY + PILL_H / 2 : barY(pi - 1)

          return (
            <g key={pi}>
              {/* ── INCOMING connector ── */}
              {isParallel ? (
                <>
                  {/* Vertical from entry down to fork bar */}
                  <Arrow x1={CX} y1={entryY} x2={CX} y2={rowY[pi] - VG / 2} />
                  {/* Horizontal fork bar */}
                  <Line x1={leftX} y1={rowY[pi] - VG / 2} x2={rightX} y2={rowY[pi] - VG / 2} />
                  {/* Verticals from fork bar to each node */}
                  {nodes.map((n, i) => (
                    <Arrow key={i} x1={n.x + NW / 2} y1={rowY[pi] - VG / 2} x2={n.x + NW / 2} y2={n.y} />
                  ))}
                </>
              ) : (
                /* Single node: straight arrow from entry */
                <Arrow x1={nodes[0].x + NW / 2} y1={entryY} x2={nodes[0].x + NW / 2} y2={nodes[0].y} />
              )}

              {/* ── NODES ── */}
              {nodes.map((n, i) => <ToolNode key={i} node={n} />)}

              {/* ── OUTGOING connector ── */}
              {pi < phases.length - 1 && isParallel && (
                <>
                  {/* Verticals from each node bottom to join bar */}
                  {nodes.map((n, i) => (
                    <Line key={i} x1={n.x + NW / 2} y1={n.y + NH} x2={n.x + NW / 2} y2={BY} />
                  ))}
                  {/* Horizontal join bar */}
                  <Line x1={leftX} y1={BY} x2={rightX} y2={BY} />
                  {/* No extra arrow — the NEXT phase's incoming connector draws it */}
                </>
              )}
              {pi < phases.length - 1 && !isParallel && (
                /* Single node outgoing — next phase's incoming arrow covers it */
                <Line x1={nodes[0].x + NW / 2} y1={nodes[0].y + NH} x2={nodes[0].x + NW / 2} y2={BY} />
              )}

              {/* ── Last phase → END ── */}
              {pi === phases.length - 1 && (
                <>
                  {isParallel && (
                    <>
                      {nodes.map((n, i) => (
                        <Line key={i} x1={n.x + NW / 2} y1={n.y + NH} x2={n.x + NW / 2} y2={BY} />
                      ))}
                      <Line x1={leftX} y1={BY} x2={rightX} y2={BY} />
                      <Arrow x1={CX} y1={BY} x2={CX} y2={endPillY - PILL_H / 2} />
                    </>
                  )}
                  {!isParallel && (
                    <Arrow x1={nodes[0].x + NW / 2} y1={nodes[0].y + NH} x2={CX} y2={endPillY - PILL_H / 2} />
                  )}
                </>
              )}
            </g>
          )
        })}

        {/* ── END pill ── */}
        <Pill cx={CX} cy={endPillY} label="✓  DONE" done />
      </svg>
    </div>
  )
}
