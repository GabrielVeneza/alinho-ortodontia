import { ArrowRight, Clock, MapPin, MessageCircle, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Appliance } from './Appliance'
import { Arch } from './Arch'
import { Booking } from './Booking'
import { author, clinic, faqs, steps, treatments, waLink, type TreatmentId } from './data'

function Logo() {
  return (
    <a className="logo" href="#topo" aria-label={`${clinic.name}, início`}>
      <svg viewBox="0 0 32 32" aria-hidden>
        <path d="M5 8 Q5 25 16 25 Q27 25 27 8" />
        {[7, 11.5, 16, 20.5, 25].map((x, i) => (
          <rect key={x} x={x - 1.8} y={[16, 21, 23, 21, 16][i] - 1.8} width="3.6" height="3.6" rx="0.8" />
        ))}
      </svg>
      <span>
        {clinic.short}
        <small>ortodontia</small>
      </span>
    </a>
  )
}

const ROWS: { key: 'aparencia' | 'remove' | 'ideal' | 'rotina'; label: string }[] = [
  { key: 'aparencia', label: 'Como fica' },
  { key: 'remove', label: 'Tira para comer?' },
  { key: 'ideal', label: 'Para quem' },
  { key: 'rotina', label: 'Rotina' },
]

export default function App() {
  const [treatment, setTreatment] = useState<TreatmentId | null>(null)
  const [tab, setTab] = useState(0)
  const [barVisible, setBarVisible] = useState(false)
  const heroRef = useRef<HTMLElement>(null)

  // barra fixa no celular: aparece depois do topo e some perto do formulário
  useEffect(() => {
    const hero = heroRef.current
    const form = document.getElementById('agendar')
    if (!hero || !form) return
    let heroIn = true
    let formIn = false
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero) heroIn = e.isIntersecting
        if (e.target === form) formIn = e.isIntersecting
      }
      setBarVisible(!heroIn && !formIn)
    })
    io.observe(hero)
    io.observe(form)
    return () => io.disconnect()
  }, [])

  const choose = (t: TreatmentId) => {
    setTreatment(t)
    const form = document.getElementById('agendar')
    form?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    form?.querySelector<HTMLInputElement>('input[name="dia"]:checked')?.focus({ preventScroll: true })
  }

  return (
    <>
      <a className="skip" href="#agendar">
        Pular para o agendamento
      </a>
      <header className="top" id="topo">
        <Logo />
        <nav aria-label="Seções">
          <a href="#tratamentos">Tratamentos</a>
          <a href="#duvidas">Dúvidas</a>
          <a href="#clinica">A clínica</a>
        </nav>
        <a className="btn btn-small" href="#agendar">
          Agendar avaliação
        </a>
      </header>

      <main>
        <section className="hero" ref={heroRef} aria-labelledby="hero-title">
          <div className="hero-copy">
            <h1 id="hero-title">Dentes alinhados sem esconder o sorriso.</h1>
            <p className="hero-sub">
              Alinhadores invisíveis, aparelho estético ou metálico, com o plano e o valor definidos na primeira consulta.
            </p>
            <Arch />
          </div>
          <Booking treatment={treatment} onTreatment={setTreatment} />
        </section>

        <section className="section compare" id="tratamentos" aria-labelledby="compare-title">
          <div className="section-head">
            <h2 id="compare-title">Qual aparelho combina com você</h2>
            <p>Os quatro caminhos lado a lado. Na avaliação, a ortodontista indica o que funciona para o seu caso.</p>
          </div>

          <div className="compare-table" role="table" aria-label="Comparação de tratamentos">
            <div className="ct-row ct-headrow" role="row">
              <span className="ct-corner" role="columnheader">
                <span className="sr-only">Característica</span>
              </span>
              {treatments.map((t) => (
                <div key={t.id} className="ct-head" role="columnheader">
                  <Appliance id={t.id} />
                  <span>{t.name}</span>
                </div>
              ))}
            </div>
            {ROWS.map((r) => (
              <div key={r.key} className="ct-row" role="row">
                <span className="ct-label" role="rowheader">
                  {r.label}
                </span>
                {treatments.map((t) => (
                  <span key={t.id} className="ct-cell" role="cell">
                    {t[r.key]}
                  </span>
                ))}
              </div>
            ))}
            <div className="ct-row ct-actions" role="row">
              <span role="cell" />
              {treatments.map((t) => (
                <span key={t.id} role="cell">
                  <button type="button" className="btn btn-line" onClick={() => choose(t.id)}>
                    Avaliar {t.short.toLowerCase()} <ArrowRight size={16} aria-hidden />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="compare-tabs">
            <div className="tabs" role="tablist" aria-label="Tratamentos">
              {treatments.map((t, i) => (
                <button
                  key={t.id}
                  id={`tab-${t.id}`}
                  role="tab"
                  type="button"
                  aria-selected={tab === i}
                  aria-controls={`panel-${t.id}`}
                  tabIndex={tab === i ? 0 : -1}
                  onClick={() => setTab(i)}
                  onKeyDown={(e) => {
                    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
                    const n = (tab + (e.key === 'ArrowRight' ? 1 : treatments.length - 1)) % treatments.length
                    setTab(n)
                    document.getElementById(`tab-${treatments[n].id}`)?.focus()
                  }}
                >
                  {t.short}
                </button>
              ))}
            </div>
            {treatments.map((t, i) => (
              <div key={t.id} id={`panel-${t.id}`} role="tabpanel" aria-labelledby={`tab-${t.id}`} hidden={tab !== i} className="tab-panel">
                <div className="tab-head">
                  <Appliance id={t.id} />
                  <h3>{t.name}</h3>
                </div>
                <dl>
                  {ROWS.map((r) => (
                    <div key={r.key}>
                      <dt>{r.label}</dt>
                      <dd>{t[r.key]}</dd>
                    </div>
                  ))}
                </dl>
                <button type="button" className="btn btn-line" onClick={() => choose(t.id)}>
                  Quero avaliar {t.short.toLowerCase()} <ArrowRight size={16} aria-hidden />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="section fears" id="duvidas" aria-labelledby="fears-title">
          <figure className="fears-photo">
            <img src="/img/orla.webp" alt="Mulher sorrindo sentada em um banco à beira-mar no fim de tarde" loading="lazy" width="960" height="640" />
          </figure>
          <div className="fears-body">
            <h2 id="fears-title">O que todo mundo pergunta antes de começar</h2>
            <div className="faq">
              {faqs.map((f, i) => (
                <details key={f.q} name="faq" open={i === 0}>
                  <summary>
                    {f.q}
                    <Plus className="faq-icon" size={20} aria-hidden />
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section first" aria-labelledby="first-title">
          <div className="section-head">
            <h2 id="first-title">Como é a primeira consulta</h2>
            <p>Uma hora, sem compromisso. Você sai sabendo o tempo, o aparelho e o valor.</p>
          </div>
          <ol className="steps">
            {steps.map((s) => (
              <li key={s.t}>
                <span className="step-bracket" aria-hidden />
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="section clinic" id="clinica" aria-labelledby="clinic-title">
          <div className="clinic-photos">
            <img src="/img/consultorio.webp" alt="Consultório com cadeira odontológica e bancada brancas" loading="lazy" width="960" height="640" />
            <img src="/img/consulta.webp" alt="Dentista atendendo um menino na cadeira do consultório" loading="lazy" width="960" height="636" />
          </div>
          <div className="clinic-info">
            <h2 id="clinic-title">Na Tijuca, perto de você</h2>
            <p>Consultório só de ortodontia, com escaneamento digital e horários até as 19h para quem trabalha ou estuda.</p>
            <ul className="facts">
              <li>
                <MapPin size={20} aria-hidden />
                <span>{clinic.endereco}</span>
              </li>
              {clinic.horarios.map(([d, h]) => (
                <li key={d}>
                  <Clock size={20} aria-hidden />
                  <span>
                    {d}: <strong>{h}</strong>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="final" aria-labelledby="final-title">
          <div className="final-arch" aria-hidden>
            <Arch animate={false} controls={false} />
          </div>
          <div className="final-copy">
            <h2 id="final-title">O sorriso do mês 18 começa com uma avaliação.</h2>
            <div className="final-actions">
              <a className="btn btn-primary" href="#agendar">
                Escolher horário
              </a>
              <a className="btn btn-ghost" href={waLink(`Olá! Quero agendar uma avaliação na ${clinic.name}.`)} target="_blank" rel="noopener">
                <MessageCircle size={20} aria-hidden /> Falar no WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <Logo />
        <p>
          Projeto de demonstração: a {clinic.name} é fictícia. Fotos: StockSnap (CC0). Site por{' '}
          <a href={author.url} target="_blank" rel="noopener">
            {author.name}
          </a>
          .
        </p>
      </footer>

      <a className="mbar" href="#agendar" data-show={barVisible || undefined} tabIndex={barVisible ? 0 : -1} aria-hidden={!barVisible}>
        <MessageCircle size={20} aria-hidden /> Agendar avaliação
      </a>
    </>
  )
}
