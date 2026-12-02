import { useEffect, useRef, useState } from 'react'

const CITY_OPTIONS = [
  'Caracas',
  'Valencia',
  'Maracaibo',
  'Barquisimeto',
  'Lechería / Anzoátegui',
  'Maracay',
  'Isla de Margarita',
  'Otra ciudad / Exterior',
]

const ROLE_OPTIONS = [
  { label: 'Marketing Digital & Growth', tag: 'GROWTH' },
  { label: 'Fundador / Dueño de eCommerce', tag: 'FOUNDER' },
  { label: 'Gerente Tech / Producto / IT', tag: 'TECH' },
  { label: 'Ventas & Estrategia Comercial', tag: 'VENTAS' },
  { label: 'Logística, Pagos & Operaciones', tag: 'OPS' },
  { label: 'Branding & Contenido', tag: 'BRAND' },
  { label: 'Emprendedor / Lanzando tienda', tag: 'STARTUP' },
  { label: 'Otra área', tag: 'OTRO' },
]

const ATTENDANCE_OPTIONS = [
  {
    value: 'Sí, estuve en eCOM 2026',
    sub: 'Ya viví la energía de la edición pasada y quiero volver.',
    badge: 'ALUMNI 2026',
  },
  {
    value: 'Sí, en ediciones anteriores',
    sub: 'Conozco eCOM y regreso con todo para el 2027.',
    badge: 'COMUNIDAD',
  },
  {
    value: 'No, será mi primera vez',
    sub: 'Listo para vivir mi primer eCOM en grande.',
    badge: 'PRIMERA VEZ',
  },
]

const TOPIC_OPTIONS = [
  'IA y Automatización para eCommerce',
  'Tráfico Pago, Ads & Conversión',
  'Escalamiento y Finanzas Digitales',
  'Logística, Envíos & Pasarelas de Pago',
  'Social Commerce, Contenido & Marca',
  'CRM, Retención & Fidelización',
  'Omnicanalidad & Retail Digital',
  'Networking & Alianzas Estratégicas',
]

const TOTAL_STEPS = 5
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

export function QualificationFormStage({ onComplete, onBackToVideo }) {
  // subPhase: 'gate' | 'questions' | 'evaluating'
  const [subPhase, setSubPhase] = useState('gate')
  const [step, setStep] = useState(0)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    city: '',
    customCity: '',
    role: '',
    attendedBefore: '',
    topics: [],
  })

  const advanceTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) {
        window.clearTimeout(advanceTimerRef.current)
      }
    }
  }, [])

  function scheduleNextStep(nextStep) {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current)
    }
    advanceTimerRef.current = window.setTimeout(() => {
      setStep(nextStep)
    }, 240)
  }

  function handleSelectCity(city) {
    setFormData((prev) => ({
      ...prev,
      city,
      customCity: city === 'Otra ciudad / Exterior' ? prev.customCity : '',
    }))
    if (city !== 'Otra ciudad / Exterior') {
      scheduleNextStep(2)
    }
  }

  function handleSelectRole(role) {
    setFormData((prev) => ({ ...prev, role }))
    scheduleNextStep(3)
  }

  function handleSelectAttendance(attendedBefore) {
    setFormData((prev) => ({ ...prev, attendedBefore }))
    scheduleNextStep(4)
  }

  function toggleTopic(topic) {
    setFormData((prev) => {
      const exists = prev.topics.includes(topic)
      return {
        ...prev,
        topics: exists
          ? prev.topics.filter((t) => t !== topic)
          : [...prev.topics, topic],
      }
    })
  }

  function canAdvanceCurrentStep() {
    if (step === 0) return formData.name.trim().length >= 2
    if (step === 1) {
      if (!formData.city) return false
      if (formData.city === 'Otra ciudad / Exterior') {
        return formData.customCity.trim().length >= 2
      }
      return true
    }
    if (step === 2) return Boolean(formData.role)
    if (step === 3) return Boolean(formData.attendedBefore)
    if (step === 4) return formData.topics.length > 0
    return false
  }

  function handleNext(event) {
    if (event) event.preventDefault()
    if (!canAdvanceCurrentStep()) return

    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1)
      return
    }

    // Final submission -> brief evaluating beat, then ALWAYS pass to Thank You
    setSubPhase('evaluating')
    const resolvedCity =
      formData.city === 'Otra ciudad / Exterior' && formData.customCity.trim()
        ? formData.customCity.trim()
        : formData.city

    const finalPayload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      city: resolvedCity,
      role: formData.role,
      attendedBefore: formData.attendedBefore,
      topics: formData.topics,
    }

    advanceTimerRef.current = window.setTimeout(() => {
      onComplete(finalPayload)
    }, 1550)
  }

  function handlePrev() {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current)
    }
    if (step === 0) {
      setSubPhase('gate')
    } else {
      setStep((s) => s - 1)
    }
  }

  if (subPhase === 'gate') {
    return (
      <section
        className="stage-panel gate-stage"
        aria-label="Validación de perfil eCOM 2027"
      >
        <div className="status-pill">
          <span className="status-dot" aria-hidden="true" />
          <span>FILTRO DE ACCESO · ECOM 2027</span>
        </div>

        <h2 className="stage-headline gate-headline">
          <span className="stage-kicker">Queremos saber si</span>
          <span className="headline-display gate-display">
            REALMENTE PUEDES ASISTIR
          </span>
        </h2>

        <p className="hero-copy">
          Responde 5 preguntas rápidas sobre ti y tu enfoque en eCommerce para validar
          tu acceso anticipado a la Edición 2027.
        </p>

        <div className="gate-actions">
          <button
            type="button"
            className="primary-glow-btn"
            onClick={() => setSubPhase('questions')}
          >
            <span className="btn-sheen" aria-hidden="true" />
            <span>COMENZAR VALIDACIÓN</span>
            <span className="btn-arrow" aria-hidden="true">
              ⟶
            </span>
          </button>

          <button
            type="button"
            className="ghost-text-btn"
            onClick={onBackToVideo}
          >
            ← Volver al video de eCOM 2026
          </button>
        </div>
      </section>
    )
  }

  if (subPhase === 'evaluating') {
    return (
      <section
        className="stage-panel evaluating-stage"
        aria-label="Evaluando tu perfil"
        aria-live="polite"
      >
        <div className="eval-card">
          <div className="eval-spinner" aria-hidden="true">
            <span className="eval-ring" />
            <span className="eval-core" />
          </div>
          <p className="eval-eyebrow">ANALIZANDO TU PERFIL · ECOM 2027</p>
          <h2 className="eval-title">
            Validando acceso para {formData.name.trim().split(' ')[0] || 'ti'}...
          </h2>
          <ul className="eval-checklist">
            <li className="eval-check-item delay-1">
              <span>✦</span> Perfil y ciudad registrados
            </li>
            <li className="eval-check-item delay-2">
              <span>✦</span> Intereses conectados con la agenda 2027
            </li>
            <li className="eval-check-item delay-3">
              <span>✦</span> Reservando prioridad en preventa
            </li>
          </ul>
        </div>
      </section>
    )
  }

  const progressPct = ((step + 1) / TOTAL_STEPS) * 100

  return (
    <section
      className="stage-panel form-stage"
      aria-label="Formulario de validación eCOM 2027"
    >
      <div className="form-card">
        {/* Progress bar & step counter */}
        <div className="form-top-meta">
          <span className="form-step-badge">
            PREGUNTA 0{step + 1} / 0{TOTAL_STEPS}
          </span>
          <span className="form-step-tagline">QUEREMOS SABER SI PUEDES ASISTIR</span>
        </div>

        <div className="form-progress-track" aria-hidden="true">
          <div
            className="form-progress-fill"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <form className="form-body" onSubmit={handleNext}>
          {/* STEP 0: NOMBRE (+ optional email) */}
          {step === 0 && (
            <div className="question-pane" key="q-name">
              <h2 className="question-title">¿Cómo te llamas?</h2>
              <p className="question-subtitle">
                Personalizaremos tu pase de acceso prioritario con tu nombre.
              </p>

              <div className="input-stack">
                <label className="field-group">
                  <span className="field-label">NOMBRE COMPLETO *</span>
                  <input
                    type="text"
                    className="editorial-input"
                    placeholder="Ej. María Fernanda Gómez"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    autoFocus
                    required
                  />
                </label>

                <label className="field-group">
                  <span className="field-label">
                    CORREO ELECTRÓNICO <span className="field-opt">(OPCIONAL · PARA AVISARTE PRIMERO)</span>
                  </span>
                  <input
                    type="email"
                    className="editorial-input editorial-input-sm"
                    placeholder="tu@correo.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, email: e.target.value }))
                    }
                  />
                </label>
              </div>
            </div>
          )}

          {/* STEP 1: CIUDAD */}
          {step === 1 && (
            <div className="question-pane" key="q-city">
              <h2 className="question-title">¿Desde qué ciudad nos acompañarás?</h2>
              <p className="question-subtitle">
                Selecciona tu ciudad en Venezuela o indícanos desde dónde viajas.
              </p>

              <div className="options-grid options-grid-2">
                {CITY_OPTIONS.map((city, idx) => {
                  const selected = formData.city === city
                  return (
                    <button
                      type="button"
                      key={city}
                      className={`choice-card ${selected ? 'is-selected' : ''}`}
                      onClick={() => handleSelectCity(city)}
                      aria-pressed={selected}
                    >
                      <span className="choice-keycap">{LETTERS[idx]}</span>
                      <span className="choice-label">{city}</span>
                      <span className="choice-check" aria-hidden="true">
                        {selected ? '✓' : ''}
                      </span>
                    </button>
                  )
                })}
              </div>

              {formData.city === 'Otra ciudad / Exterior' && (
                <div className="inline-other-wrap">
                  <input
                    type="text"
                    className="editorial-input editorial-input-sm"
                    placeholder="Escribe tu ciudad o país..."
                    value={formData.customCity}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, customCity: e.target.value }))
                    }
                    autoFocus
                  />
                </div>
              )}
            </div>
          )}

          {/* STEP 2: ÁREA DE TRABAJO */}
          {step === 2 && (
            <div className="question-pane" key="q-role">
              <h2 className="question-title">¿En qué área trabajas?</h2>
              <p className="question-subtitle">
                Elige el rol que mejor describe lo que haces hoy.
              </p>

              <div className="options-grid options-grid-2">
                {ROLE_OPTIONS.map((item, idx) => {
                  const selected = formData.role === item.label
                  return (
                    <button
                      type="button"
                      key={item.label}
                      className={`choice-card ${selected ? 'is-selected' : ''}`}
                      onClick={() => handleSelectRole(item.label)}
                      aria-pressed={selected}
                    >
                      <span className="choice-keycap">{LETTERS[idx]}</span>
                      <span className="choice-label">{item.label}</span>
                      <span className="choice-tag">{item.tag}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* STEP 3: ¿HAS ASISTIDO ANTES A ECOM? */}
          {step === 3 && (
            <div className="question-pane" key="q-attended">
              <h2 className="question-title">¿Has asistido antes a eCOM?</h2>
              <p className="question-subtitle">
                Queremos saber si eres parte de la comunidad alumni o si debutas en 2027.
              </p>

              <div className="options-stack">
                {ATTENDANCE_OPTIONS.map((item, idx) => {
                  const selected = formData.attendedBefore === item.value
                  return (
                    <button
                      type="button"
                      key={item.value}
                      className={`choice-card choice-card-tall ${selected ? 'is-selected' : ''}`}
                      onClick={() => handleSelectAttendance(item.value)}
                      aria-pressed={selected}
                    >
                      <span className="choice-keycap">{LETTERS[idx]}</span>
                      <span className="choice-text-col">
                        <span className="choice-label">{item.value}</span>
                        <span className="choice-sub">{item.sub}</span>
                      </span>
                      <span className="choice-tag">{item.badge}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* STEP 4: TEMAS DE INTERÉS (MULTI-SELECT) */}
          {step === 4 && (
            <div className="question-pane" key="q-topics">
              <h2 className="question-title">¿Cuál es el tema que más te interesa?</h2>
              <p className="question-subtitle">
                Puedes elegir uno o varios temas que te gustaría ver en escenario.
              </p>

              <div className="options-grid options-grid-2">
                {TOPIC_OPTIONS.map((topic, idx) => {
                  const selected = formData.topics.includes(topic)
                  return (
                    <button
                      type="button"
                      key={topic}
                      className={`choice-card ${selected ? 'is-selected' : ''}`}
                      onClick={() => toggleTopic(topic)}
                      aria-pressed={selected}
                    >
                      <span className="choice-keycap">{LETTERS[idx]}</span>
                      <span className="choice-label">{topic}</span>
                      <span className="choice-check" aria-hidden="true">
                        {selected ? '✓' : '+'}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Form navigation footer */}
          <div className="form-nav-footer">
            <button
              type="button"
              className="ghost-text-btn"
              onClick={handlePrev}
            >
              ← Anterior
            </button>

            <button
              type="submit"
              className={`primary-glow-btn btn-compact ${!canAdvanceCurrentStep() ? 'is-disabled' : ''}`}
              disabled={!canAdvanceCurrentStep()}
            >
              <span className="btn-sheen" aria-hidden="true" />
              <span>
                {step === TOTAL_STEPS - 1 ? 'VALIDAR MI PERFIL' : 'SIGUIENTE'}
              </span>
              <span className="btn-arrow" aria-hidden="true">
                ⟶
              </span>
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
