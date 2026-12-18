import type { Treatment } from './data'

/* Vista de frente de três dentes com o aparelho de cada tratamento, no traço do odontograma. */

const TEETH = (
  <g className="ap-teeth">
    <path d="M8 14 Q8 6 18 6 Q28 6 28 14 L27 44 Q26 52 18 52 Q10 52 9 44 Z" />
    <path d="M32 12 Q32 4 44 4 Q56 4 56 12 L55 46 Q54 55 44 55 Q34 55 33 46 Z" />
    <path d="M60 14 Q60 6 70 6 Q80 6 80 14 L79 44 Q78 52 70 52 Q62 52 61 44 Z" />
  </g>
)

export function Appliance({ id }: { id: Treatment['id'] }) {
  return (
    <svg className={`appliance ap-${id}`} viewBox="0 0 88 60" aria-hidden>
      {id === 'infantil' ? (
        <g className="ap-teeth">
          <path d="M10 18 Q10 11 19 11 Q28 11 28 18 L27 40 Q26 47 19 47 Q12 47 11 40 Z" />
          <path d="M34 16 Q34 9 44 9 Q54 9 54 16 L53 42 Q52 50 44 50 Q36 50 35 42 Z" />
          <path d="M60 18 Q60 11 69 11 Q78 11 78 18 L77 40 Q76 47 69 47 Q62 47 61 40 Z" />
        </g>
      ) : (
        TEETH
      )}
      {id === 'alinhador' && <path className="ap-tray" d="M5 26 L5 46 Q6 57 18 57 Q26 57 31 52 Q36 59 44 59 Q52 59 57 52 Q62 57 70 57 Q82 57 83 46 L83 26" />}
      {(id === 'metalico' || id === 'estetico') && (
        <>
          <path className="ap-wire" d="M2 30 Q44 33 86 30" />
          {[18, 44, 70].map((x) => (
            <rect key={x} className="ap-bracket" x={x - 5} y={26} width="10" height="9" rx="2" />
          ))}
        </>
      )}
      {id === 'infantil' && (
        <path className="ap-wire ap-bow" d="M3 30 Q3 22 9 22 Q14 22 14 30 Q14 34 19 34 L69 34 Q74 34 74 30 Q74 22 79 22 Q85 22 85 30" />
      )}
    </svg>
  )
}
