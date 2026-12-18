import { useEffect, useId, useMemo, useRef, useState } from 'react'

/*
 * Odontograma: as duas arcadas vistas de cima, com a numeração FDI.
 * `p` vai de 0 (dentes tortos) a 1 (alinhados); o fio passa pelos braquetes
 * e fica liso conforme os dentes chegam no lugar.
 */

type Tooth = { fdi: number; x: number; y: number; a: number; w: number; h: number; nx: number; ny: number }

// largura (ao longo da arcada) e profundidade de cada dente, do 1 (central) ao 8
const WIDTH = [17, 13.5, 15.5, 14, 13.5, 20, 18.5, 17]
const DEPTH = [9, 9, 13, 15, 15, 20, 19, 18]
const GAP = 2.2

// desvios do estado inicial: deslocamento normal, rotação, deslocamento tangente
const CROOKED: [number, number, number][] = [
  [6, 16, 1.5], [-8, -24, 0], [10, 20, -2], [-5, -14, 1], [4, 10, 0], [0, 4, 0], [1, -3, 0], [2, 5, 0],
  [-7, -12, -1], [9, 26, 1], [-6, -18, 0], [5, 12, -1], [-3, -8, 0], [1, -5, 0], [0, 3, 0], [-2, -4, 0],
  [-9, -20, 1], [7, 18, -1], [-4, 22, 0], [6, -12, 1], [-4, 9, 0], [0, -4, 0], [1, 2, 0], [0, -3, 0],
  [8, 14, 0], [-6, -26, 1], [5, -16, -1], [-5, 12, 0], [3, -7, 0], [-1, 4, 0], [0, -2, 0], [1, 3, 0],
]

function buildSide(A: number, B: number, flipY: number, flipX: number, quadrant: number, cy: number): Tooth[] {
  // amostra a meia-elipse a partir do ponto central (incisivos)
  const N = 400
  const pts: { x: number; y: number; s: number }[] = []
  let s = 0
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * 1.75
    const x = A * Math.sin(t)
    const y = -B * Math.cos(t)
    if (i > 0) {
      const p = pts[i - 1]
      s += Math.hypot(x - p.x, y - p.y)
    }
    pts.push({ x, y, s })
  }
  const at = (len: number) => {
    let i = pts.findIndex((p) => p.s >= len)
    if (i <= 0) i = 1
    const p0 = pts[i - 1]
    const p1 = pts[i]
    const f = (len - p0.s) / (p1.s - p0.s || 1)
    const x = p0.x + (p1.x - p0.x) * f
    const y = p0.y + (p1.y - p0.y) * f
    const tx = p1.x - p0.x
    const ty = p1.y - p0.y
    const m = Math.hypot(tx, ty) || 1
    return { x, y, tx: tx / m, ty: ty / m }
  }
  const out: Tooth[] = []
  let cursor = GAP / 2
  for (let k = 0; k < 8; k++) {
    const w = WIDTH[k]
    const c = at(cursor + w / 2)
    cursor += w + GAP
    // normal para fora da arcada
    let nx = c.ty
    let ny = -c.tx
    const x = c.x * flipX
    const y = c.y * flipY + cy
    nx *= flipX
    ny *= flipY
    const a = (Math.atan2(c.ty * flipY, c.tx * flipX) * 180) / Math.PI
    out.push({ fdi: quadrant * 10 + k + 1, x, y, a, w, h: DEPTH[k], nx, ny })
  }
  return out
}

type Layout = { teeth: Tooth[]; mid: number; box: [number, number, number, number] }

function buildTeeth(): Layout {
  const upper = [...buildSide(112, 150, 1, -1, 1, 0), ...buildSide(112, 150, 1, 1, 2, 0)]
  const lowerRaw = [...buildSide(100, 138, -1, 1, 3, 0), ...buildSide(100, 138, -1, -1, 4, 0)]
  const upperBottom = Math.max(...upper.map((t) => t.y + t.h))
  const lowerTop = Math.min(...lowerRaw.map((t) => t.y - t.h))
  const cy = upperBottom + 30 - lowerTop
  const lower = lowerRaw.map((t) => ({ ...t, y: t.y + cy }))
  const teeth = [...upper, ...lower]
  const pad = 30
  const xs = teeth.map((t) => t.x)
  const ys = teeth.map((t) => t.y)
  const x0 = Math.min(...xs) - pad
  const y0 = Math.min(...ys) - pad
  const box: Layout['box'] = [x0, y0, Math.max(...xs) + pad - x0, Math.max(...ys) + pad - y0]
  return { teeth, mid: upperBottom + 15, box }
}

const ease = (t: number) => 1 - Math.pow(1 - t, 3)

function smoothPath(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return ''
  let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1x = p1.x + (p2.x - p0.x) / 6
    const c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6
    const c2y = p2.y - (p3.y - p1.y) / 6
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return d
}

type Placed = Tooth & { px: number; py: number; pa: number; bx: number; by: number }

function place(teeth: Tooth[], p: number): Placed[] {
  const k = 1 - ease(p)
  return teeth.map((t, i) => {
    const [dn, dr, dt] = CROOKED[i]
    const tx = -t.ny
    const ty = t.nx
    const px = t.x + (t.nx * dn + tx * dt) * k
    const py = t.y + (t.ny * dn + ty * dt) * k
    const pa = t.a + dr * k
    // braquete na face de fora do dente, acompanhando a rotação
    const r = ((pa - t.a) * Math.PI) / 180
    const ox = t.nx * Math.cos(r) - t.ny * Math.sin(r)
    const oy = t.nx * Math.sin(r) + t.ny * Math.cos(r)
    const off = t.h / 2 + 1.5
    return { ...t, px, py, pa, bx: px + ox * off, by: py + oy * off }
  })
}

function wireFor(placed: Placed[], from: number) {
  // ordem do fio: 8 → 1 de um lado, 1 → 8 do outro
  const left = placed.slice(from, from + 8).reverse()
  const right = placed.slice(from + 8, from + 16)
  return smoothPath([...left, ...right].map((t) => ({ x: t.bx, y: t.by })))
}

export const TOTAL_MONTHS = 18

export function Arch({ animate = true, controls = true }: { animate?: boolean; controls?: boolean }) {
  const { teeth, mid, box } = useMemo(buildTeeth, [])
  const reduced = useMemo(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const [p, setP] = useState(() => (animate && !reduced ? 0 : 1))
  const raf = useRef(0)
  const id = useId()

  useEffect(() => {
    if (!animate || reduced) return
    let start = 0
    const DELAY = 700
    const DUR = 2600
    const tick = (now: number) => {
      if (!start) start = now
      const t = Math.min(1, Math.max(0, (now - start - DELAY) / DUR))
      setP(t)
      if (t < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [animate, reduced])

  const placed = place(teeth, p)
  const month = Math.round(p * TOTAL_MONTHS)

  const onInput = (v: number) => {
    cancelAnimationFrame(raf.current)
    setP(v / TOTAL_MONTHS)
  }

  return (
    <figure className="arch">
      <svg viewBox={box.map((n) => n.toFixed(1)).join(' ')} role="img" aria-labelledby={`${id}-t`}>
        <title id={`${id}-t`}>{`Odontograma ilustrativo: arcadas no mês ${month} de ${TOTAL_MONTHS} de tratamento`}</title>
        <line className="arch-mid" x1="0" y1={box[1] + 8} x2="0" y2={box[1] + box[3] - 8} />
        <line className="arch-mid" x1={box[0] + 8} y1={mid} x2={box[0] + box[2] - 8} y2={mid} />
        {placed.map((t) => (
          <g key={t.fdi} transform={`translate(${t.px.toFixed(2)} ${t.py.toFixed(2)}) rotate(${t.pa.toFixed(2)})`}>
            <rect className="tooth" x={-t.w / 2} y={-t.h / 2} width={t.w} height={t.h} rx={Math.min(t.w, t.h) * 0.42} />
            {t.fdi % 10 >= 6 && <path className="tooth-groove" d={`M${-t.w / 4} 0 H${t.w / 4} M0 ${-t.h / 4} V${t.h / 4}`} />}
          </g>
        ))}
        <path className="wire" d={wireFor(placed, 0)} />
        <path className="wire" d={wireFor(placed, 16)} />
        {placed.map((t) => (
          <rect key={`b${t.fdi}`} className="bracket" x={t.bx - 2.4} y={t.by - 2.4} width="4.8" height="4.8" rx="1" />
        ))}
        {teeth.map((t) => {
          const d = t.h / 2 + 13
          return (
            <text key={`n${t.fdi}`} className="fdi" x={t.x + t.nx * d} y={t.y + t.ny * d} textAnchor="middle" dominantBaseline="central">
              {t.fdi}
            </text>
          )
        })}
      </svg>
      {controls && (
      <figcaption className="arch-ctrl">
        <label className="arch-label" htmlFor={`${id}-r`}>
          <span>Arraste para simular</span>
          <output className="arch-month" htmlFor={`${id}-r`}>
            {month === 0 ? 'Início' : `Mês ${month}`}
          </output>
        </label>
        <input
          id={`${id}-r`}
          className="arch-range"
          type="range"
          min={0}
          max={TOTAL_MONTHS}
          step={1}
          value={month}
          style={{ ['--fill' as string]: `${p * 100}%` }}
          onChange={(e) => onInput(Number(e.target.value))}
          aria-valuetext={month === 0 ? 'Início do tratamento' : `Mês ${month} de ${TOTAL_MONTHS}`}
        />
        <span className="arch-note">Simulação ilustrativa. O tempo real sai na avaliação.</span>
      </figcaption>
      )}
    </figure>
  )
}
