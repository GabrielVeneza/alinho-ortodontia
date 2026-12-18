import { MessageCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { clinic, treatmentLabel, waLink, type TreatmentId } from './data'

const WEEK = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const MORNING = ['08:00', '09:00', '10:30', '11:30']
const AFTERNOON = ['14:00', '15:00', '16:30', '18:00']
const ORDER: TreatmentId[] = ['alinhador', 'estetico', 'metalico', 'infantil', 'duvida']

type Day = { key: string; wd: string; dm: string; date: Date }

function nextDays(n: number): Day[] {
  const out: Day[] = []
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  while (out.length < n) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() === 0) continue
    const dm = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
    out.push({ key: d.toISOString().slice(0, 10), wd: WEEK[d.getDay()], dm, date: new Date(d) })
  }
  return out
}

// ocupação de demonstração: estável para cada dia e horário
function busy(day: string, slot: string) {
  let h = 0
  for (const c of day + slot) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h % 3 === 0
}

export function Booking({ treatment, onTreatment }: { treatment: TreatmentId | null; onTreatment: (t: TreatmentId) => void }) {
  const days = useMemo(() => nextDays(6), [])
  const [day, setDay] = useState(days[0].key)
  const [slot, setSlot] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [tried, setTried] = useState(false)

  const current = days.find((d) => d.key === day) ?? days[0]
  const slots = current.date.getDay() === 6 ? MORNING : [...MORNING, ...AFTERNOON]
  const ready = treatment && slot

  const message = [
    `Olá! Quero agendar uma avaliação na ${clinic.name}.`,
    treatment && `Tratamento de interesse: ${treatmentLabel[treatment]}`,
    slot && `Horário: ${current.wd}, ${current.dm} às ${slot}`,
    name.trim() && `Nome: ${name.trim()}`,
  ]
    .filter(Boolean)
    .join('\n')

  return (
    <form
      id="agendar"
      className="booking"
      aria-labelledby="booking-title"
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (!ready) return
        window.open(waLink(message), '_blank', 'noopener')
      }}
    >
      <h2 id="booking-title" className="booking-title">
        Agende sua avaliação
      </h2>

      <fieldset className="field">
        <legend>Tratamento de interesse</legend>
        <div className="chips">
          {ORDER.map((t) => (
            <label key={t} className="chip">
              <input type="radio" name="tratamento" checked={treatment === t} onChange={() => onTreatment(t)} />
              <span>{treatmentLabel[t]}</span>
            </label>
          ))}
        </div>
        {tried && !treatment && <p className="field-error">Escolha um tratamento, ou “Ainda não sei”.</p>}
      </fieldset>

      <fieldset className="field">
        <legend>Dia</legend>
        <div className="days">
          {days.map((d) => (
            <label key={d.key} className="day">
              <input
                type="radio"
                name="dia"
                checked={day === d.key}
                onChange={() => {
                  setDay(d.key)
                  setSlot(null)
                }}
              />
              <span className="day-wd">{d.wd}</span>
              <span className="day-dm">{d.dm}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="field">
        <legend>Horário</legend>
        <div className="slots">
          {slots.map((s) => {
            const off = busy(day, s)
            return (
              <label key={s} className="slot" data-off={off || undefined}>
                <input type="radio" name="horario" disabled={off} checked={slot === s} onChange={() => setSlot(s)} />
                <span>{s}</span>
                {off && <span className="sr-only"> (ocupado)</span>}
              </label>
            )
          })}
        </div>
        {tried && !slot && <p className="field-error">Escolha um horário livre.</p>}
      </fieldset>

      <label className="field field-name">
        <span className="legend">
          Seu nome <span className="opt">(opcional)</span>
        </span>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" placeholder="Como podemos te chamar" />
      </label>

      <button className="btn btn-primary booking-send" type="submit">
        <MessageCircle size={20} strokeWidth={2.2} aria-hidden />
        Agendar pelo WhatsApp
      </button>
      <p className="booking-foot">
        {ready
          ? `${treatmentLabel[treatment]} · ${current.wd}, ${current.dm} às ${slot}. A mensagem vai pronta; a clínica confirma por lá.`
          : 'A mensagem vai pronta com sua escolha; a clínica confirma o horário por lá.'}
      </p>
    </form>
  )
}
