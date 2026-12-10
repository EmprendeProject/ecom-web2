import { useEffect, useRef, useState } from 'react'
import { sendLeadToCrm } from '../lib/crm'
import {
  submitAttendeeRegistration,
  submitCompanyRegistration,
} from '../lib/supabase'

const AUDIENCE_OPTIONS = [
  { value: 'attendee', title: 'Como asistente' },
  { value: 'company', title: 'Como empresa' },
]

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
  { label: 'Marketing digital', tag: 'MARKETING' },
  { label: 'Tengo tienda eCommerce', tag: 'ECOMMERCE' },
  { label: 'Gerente de empresa', tag: 'GERENCIA' },
  { label: 'Ventas y estrategia comercial', tag: 'VENTAS' },
  { label: 'Trabajo en logística', tag: 'LOGÍSTICA' },
  { label: 'Creación de contenido', tag: 'CONTENIDO' },
  { label: 'Tengo tienda física', tag: 'RETAIL' },
  { label: 'Soy emprendedor', tag: 'EMPRENDEDOR' },
]

const ATTENDANCE_OPTIONS = [
  { value: 'Sí, estuve en eCOM', badge: 'ALUMNI' },
  { value: 'No, esta será mi primera vez', badge: 'PRIMERA VEZ' },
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

// Company-specific options aligned with docs/evento.md
const COMPANY_JOB_TITLES = [
  { label: 'CEO / Fundador / Socio', tag: 'DIRECCIÓN' },
  { label: 'Director / Gerente General', tag: 'GERENCIA' },
  { label: 'Director / Gerente de Marketing', tag: 'MARKETING' },
  { label: 'Gerente Comercial / Ventas', tag: 'VENTAS' },
  { label: 'Gerente de eCommerce / Operaciones', tag: 'ECOM' },
  { label: 'Brand Manager / Alianzas', tag: 'ALIANZAS' },
  { label: 'Desarrollo de Negocios / Expansión', tag: 'NEGOCIOS' },
  { label: 'Otro cargo', tag: 'OTRO' },
]

const COMPANY_INDUSTRIES = [
  'Retail / Tienda Online & Consumo',
  'Tecnología, Software & IA',
  'Agencia de Marketing / Publicidad Digital',
  'Logística, Envíos & Distribución',
  'Fintech, Pagos & Banca Digital',
  'Servicios B2B / Consultoría',
  'Moda, Belleza & Lifestyle',
  'Otro sector',
]

const COMPANY_GOALS = [
  {
    value: 'Quiero tener un stand en el evento',
    sub: 'Expón tu marca, productos y servicios frente a todo el ecosistema digital.',
    badge: 'STAND',
  },
  {
    value: 'Quiero ser aliado del evento',
    sub: 'Suma fuerzas con eCOM a través de alianzas estratégicas y visibilidad comercial.',
    badge: 'ALIADO',
  },
  {
    value: 'Quiero asistir con nuestro equipo corporativo',
    sub: 'Capacita a tu equipo en comercio electrónico, marketing, IA y automatización.',
    badge: 'EQUIPO',
  },
  {
    value: 'Quiero ser patrocinador del evento',
    sub: 'Posiciona tu marca como referente oficial de eCOM 2027.',
    badge: 'PATROCINIO',
  },
  {
    value: 'Networking B2B y nuevas oportunidades de negocio',
    sub: 'Conecta directamente con tomadores de decisión, empresarios y potenciales clientes.',
    badge: 'B2B',
  },
]

const COMPANY_SIZES = [
  {
    value: '1 a 10 personas',
    sub: 'Negocio ágil en etapa de crecimiento digital.',
    badge: 'EMERGENTE',
  },
  {
    value: '11 a 50 personas',
    sub: 'Operación consolidada buscando escalar resultados.',
    badge: 'EN ESCALA',
  },
  {
    value: '51 a 200 personas',
    sub: 'Empresa establecida con múltiples áreas comerciales.',
    badge: 'MEDIANA',
  },
  {
    value: 'Más de 200 personas',
    sub: 'Corporación o grupo empresarial de alto alcance.',
    badge: 'CORPORATIVO',
  },
]

const TOTAL_STEPS = 6 // Step 0 (mode selector) + 5 tailored steps
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

function waitMs(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

function isValidPhone(value) {
  const digits = value.replace(/\D/g, '')
  return digits.length >= 7 && value.trim().length <= 40
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

export function QualificationFormStage({ onComplete, onBackToVideo }) {
  // subPhase: 'gate' | 'questions' | 'evaluating'
  const [subPhase, setSubPhase] = useState('gate')
  const [step, setStep] = useState(0)
  const [submitError, setSubmitError] = useState('')
  const [formData, setFormData] = useState({
    audienceType: '', // 'attendee' | 'company'
    // Shared contact fields
    name: '',
    phone: '',
    email: '',
    // Attendee fields
    city: '',
    customCity: '',
    role: '',
    attendedBefore: '',
    topics: [],
    // Company fields
    companyName: '',
    jobTitle: '',
    customJobTitle: '',
    industry: '',
    customIndustry: '',
    participationGoals: [],
    companySize: '',
  })

  const advanceTimerRef = useRef(null)
  const mountedRef = useRef(true)
  // 'idle' | 'pending' | 'sent' — evita duplicar el lead en el CRM al reintentar el envío
  const crmStatusRef = useRef('idle')
  const isCompany = formData.audienceType === 'company'

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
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

  function handleSelectAudience(audienceType) {
    setFormData((prev) => ({ ...prev, audienceType }))
    scheduleNextStep(1)
  }

  // Attendee handlers
  function handleSelectCity(city) {
    setFormData((prev) => ({
      ...prev,
      city,
      customCity: city === 'Otra ciudad / Exterior' ? prev.customCity : '',
    }))
    if (city !== 'Otra ciudad / Exterior') {
      scheduleNextStep(3)
    }
  }

  function handleSelectRole(role) {
    setFormData((prev) => ({ ...prev, role }))
    scheduleNextStep(4)
  }

  function handleSelectAttendance(attendedBefore) {
    setFormData((prev) => ({ ...prev, attendedBefore }))
    scheduleNextStep(5)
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

  // Company handlers
  function handleSelectJobTitle(jobTitle) {
    setFormData((prev) => ({
      ...prev,
      jobTitle,
      customJobTitle: jobTitle === 'Otro cargo' ? prev.customJobTitle : '',
    }))
    if (jobTitle !== 'Otro cargo') {
      scheduleNextStep(3)
    }
  }

  function handleSelectIndustry(industry) {
    setFormData((prev) => ({
      ...prev,
      industry,
      customIndustry: industry === 'Otro sector' ? prev.customIndustry : '',
    }))
    if (industry !== 'Otro sector') {
      scheduleNextStep(4)
    }
  }

  function toggleCompanyGoal(goal) {
    setFormData((prev) => {
      const exists = prev.participationGoals.includes(goal)
      return {
        ...prev,
        participationGoals: exists
          ? prev.participationGoals.filter((g) => g !== goal)
          : [...prev.participationGoals, goal],
      }
    })
  }

  function handleSelectCompanySize(companySize) {
    setFormData((prev) => ({ ...prev, companySize }))
  }

  function canAdvanceCurrentStep() {
    if (step === 0) return Boolean(formData.audienceType)

    if (!isCompany) {
      if (step === 1) {
        return (
          formData.name.trim().length >= 2 &&
          isValidPhone(formData.phone) &&
          isValidEmail(formData.email)
        )
      }
      if (step === 2) {
        if (!formData.city) return false
        if (formData.city === 'Otra ciudad / Exterior') {
          return formData.customCity.trim().length >= 2
        }
        return true
      }
      if (step === 3) return Boolean(formData.role)
      if (step === 4) return Boolean(formData.attendedBefore)
      if (step === 5) return formData.topics.length > 0
      return false
    }

    // Company branch validation
    if (step === 1) {
      return (
        formData.companyName.trim().length >= 2 &&
        formData.name.trim().length >= 2 &&
        isValidPhone(formData.phone) &&
        isValidEmail(formData.email)
      )
    }
    if (step === 2) {
      if (!formData.jobTitle) return false
      if (formData.jobTitle === 'Otro cargo') {
        return formData.customJobTitle.trim().length >= 2
      }
      return true
    }
    if (step === 3) {
      if (!formData.industry) return false
      if (formData.industry === 'Otro sector') {
        return formData.customIndustry.trim().length >= 2
      }
      return true
    }
    if (step === 4) return formData.participationGoals.length > 0
    if (step === 5) return Boolean(formData.companySize)
    return false
  }

  // Pancake CRM en segundo plano: si falla, el registro sigue guardado en Supabase
  // y el usuario no ve ningún error.
  function syncLeadToCrm(payload) {
    if (crmStatusRef.current !== 'idle') return
    crmStatusRef.current = 'pending'
    sendLeadToCrm(payload).then(
      () => {
        crmStatusRef.current = 'sent'
      },
      () => {
        crmStatusRef.current = 'idle'
      },
    )
  }

  async function submitRegistration() {
    setSubmitError('')
    setSubPhase('evaluating')

    try {
      if (!isCompany) {
        const resolvedCity =
          formData.city === 'Otra ciudad / Exterior' && formData.customCity.trim()
            ? formData.customCity.trim()
            : formData.city

        const payload = {
          audienceType: 'attendee',
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          city: resolvedCity,
          role: formData.role,
          attendedBefore: formData.attendedBefore,
          topics: formData.topics,
        }

        syncLeadToCrm(payload)
        await Promise.all([submitAttendeeRegistration(payload), waitMs(1400)])

        if (mountedRef.current) {
          onComplete(payload)
        }
        return
      }

      const resolvedJob =
        formData.jobTitle === 'Otro cargo' && formData.customJobTitle.trim()
          ? formData.customJobTitle.trim()
          : formData.jobTitle
      const resolvedIndustry =
        formData.industry === 'Otro sector' && formData.customIndustry.trim()
          ? formData.customIndustry.trim()
          : formData.industry

      const companyPayload = {
        audienceType: 'company',
        companyName: formData.companyName.trim(),
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        jobTitle: resolvedJob,
        industry: resolvedIndustry,
        participationGoals: formData.participationGoals,
        companySize: formData.companySize,
      }

      syncLeadToCrm(companyPayload)
      const [queueNumber] = await Promise.all([
        submitCompanyRegistration(companyPayload),
        waitMs(1400),
      ])

      if (mountedRef.current) {
        onComplete({ ...companyPayload, queueNumber })
      }
    } catch {
      if (mountedRef.current) {
        setSubmitError(
          'No pudimos guardar tu registro en este momento. Verifica tu conexión e inténtalo de nuevo.',
        )
      }
    }
  }

  function handleNext(event) {
    if (event) event.preventDefault()
    if (!canAdvanceCurrentStep()) return

    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1)
      return
    }

    void submitRegistration()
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
          Responde unas preguntas rápidas para validar tu perfil y reservar tu prioridad
          de acceso a la Edición 2027.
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
          {submitError ? (
            <>
              <p className="eval-eyebrow">CONEXIÓN INTERRUMPIDA</p>
              <h2 className="eval-title">Hubo un problema al enviar</h2>
              <p className="eval-error-msg" role="alert">
                {submitError}
              </p>
              <div className="eval-error-actions">
                <button
                  type="button"
                  className="primary-glow-btn btn-compact"
                  onClick={() => void submitRegistration()}
                >
                  <span className="btn-sheen" aria-hidden="true" />
                  <span>REINTENTAR ENVÍO</span>
                </button>
                <button
                  type="button"
                  className="ghost-text-btn"
                  onClick={() => {
                    setSubmitError('')
                    setSubPhase('questions')
                  }}
                >
                  ← Volver a revisar
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="eval-spinner" aria-hidden="true">
                <span className="eval-ring" />
                <span className="eval-core" />
              </div>
              <p className="eval-eyebrow">
                {isCompany
                  ? 'EVALUANDO POSTULACIÓN EMPRESARIAL · ECOM 2027'
                  : 'ANALIZANDO TU PERFIL · ECOM 2027'}
              </p>
              <h2 className="eval-title">
                {isCompany
                  ? `Revisando disponibilidad para ${formData.companyName.trim() || 'tu empresa'}...`
                  : `Validando acceso para ${formData.name.trim().split(' ')[0] || 'ti'}...`}
              </h2>
              <ul className="eval-checklist">
                {isCompany ? (
                  <>
                    <li className="eval-check-item delay-1">
                      <span>✦</span> Datos de empresa y sector verificados
                    </li>
                    <li className="eval-check-item delay-2">
                      <span>✦</span> Evaluando cupos para marcas participantes
                    </li>
                    <li className="eval-check-item delay-3">
                      <span>✦</span> Asignando lugar en lista de espera prioritaria
                    </li>
                  </>
                ) : (
                  <>
                    <li className="eval-check-item delay-1">
                      <span>✦</span> Perfil y ciudad registrados
                    </li>
                    <li className="eval-check-item delay-2">
                      <span>✦</span> Intereses conectados con la agenda 2027
                    </li>
                    <li className="eval-check-item delay-3">
                      <span>✦</span> Reservando prioridad en preventa
                    </li>
                  </>
                )}
              </ul>
            </>
          )}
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
            PASO 0{step + 1} / 0{TOTAL_STEPS}
          </span>
          <span className="form-step-tagline">
            {step === 0
              ? 'SELECCIONA TU MODALIDAD'
              : isCompany
                ? 'PRESELECCIÓN EMPRESARIAL · ECOM 2027'
                : 'QUEREMOS SABER SI PUEDES ASISTIR'}
          </span>
        </div>

        <div className="form-progress-track" aria-hidden="true">
          <div
            className="form-progress-fill"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <form className="form-body" onSubmit={handleNext}>
          {/* STEP 0: ASISTENTE VS EMPRESA */}
          {step === 0 && (
            <div className="question-pane" key="q-audience">
              <h2 className="question-title">¿Cómo deseas participar en eCOM 2027?</h2>

              <div className="audience-grid">
                {AUDIENCE_OPTIONS.map((item, idx) => {
                  const selected = formData.audienceType === item.value
                  return (
                    <button
                      type="button"
                      key={item.value}
                      className={`audience-card ${selected ? 'is-selected' : ''}`}
                      onClick={() => handleSelectAudience(item.value)}
                      aria-pressed={selected}
                    >
                      <span className="choice-keycap">{LETTERS[idx]}</span>
                      <strong className="audience-card-title">{item.title}</strong>
                      <span className="choice-check" aria-hidden="true">
                        {selected ? '✓' : '⟶'}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* =====================================================
              BRANCH A: ASISTENTE (FLUJO ORIGINAL)
              ===================================================== */}
          {!isCompany && step === 1 && (
            <div className="question-pane" key="a-name">
              <h2 className="question-title">¿Cómo te llamas?</h2>
              <p className="question-subtitle">
                Déjanos tus datos para personalizar tu pase y avisarte primero cuando abran las entradas.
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
                    autoComplete="name"
                    autoFocus
                    required
                  />
                </label>

                <div className="input-row-2">
                  <label className="field-group">
                    <span className="field-label">TELÉFONO / WHATSAPP *</span>
                    <input
                      type="tel"
                      className="editorial-input editorial-input-sm"
                      placeholder="Ej. +58 412 1234567"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      autoComplete="tel"
                      required
                    />
                  </label>

                  <label className="field-group">
                    <span className="field-label">CORREO ELECTRÓNICO *</span>
                    <input
                      type="email"
                      className="editorial-input editorial-input-sm"
                      placeholder="tu@correo.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, email: e.target.value }))
                      }
                      autoComplete="email"
                      required
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {!isCompany && step === 2 && (
            <div className="question-pane" key="a-city">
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

          {!isCompany && step === 3 && (
            <div className="question-pane" key="a-role">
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

          {!isCompany && step === 4 && (
            <div className="question-pane" key="a-attended">
              <h2 className="question-title">¿Has asistido antes a eCOM?</h2>
              <p className="question-subtitle">
                Cuéntanos si ya formaste parte de una edición anterior.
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
                      <span className="choice-label">{item.value}</span>
                      <span className="choice-tag">{item.badge}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {!isCompany && step === 5 && (
            <div className="question-pane" key="a-topics">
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

          {/* =====================================================
              BRANCH B: EMPRESA (PRESELECCIÓN B2B)
              ===================================================== */}
          {isCompany && step === 1 && (
            <div className="question-pane" key="c-identity">
              <h2 className="question-title">Cuéntanos sobre tu empresa</h2>
              <p className="question-subtitle">
                Los cupos empresariales en eCOM 2027 son limitados y pasan por preselección.
              </p>

              <div className="input-stack">
                <div className="input-row-2">
                  <label className="field-group">
                    <span className="field-label">NOMBRE DE LA EMPRESA *</span>
                    <input
                      type="text"
                      className="editorial-input editorial-input-sm"
                      placeholder="Ej. Nova Commerce C.A."
                      value={formData.companyName}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, companyName: e.target.value }))
                      }
                      autoComplete="organization"
                      autoFocus
                      required
                    />
                  </label>

                  <label className="field-group">
                    <span className="field-label">TU NOMBRE COMPLETO *</span>
                    <input
                      type="text"
                      className="editorial-input editorial-input-sm"
                      placeholder="Ej. Carlos Mendoza"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, name: e.target.value }))
                      }
                      autoComplete="name"
                      required
                    />
                  </label>
                </div>

                <div className="input-row-2">
                  <label className="field-group">
                    <span className="field-label">TELÉFONO / WHATSAPP *</span>
                    <input
                      type="tel"
                      className="editorial-input editorial-input-sm"
                      placeholder="Ej. +58 412 1234567"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      autoComplete="tel"
                      required
                    />
                  </label>

                  <label className="field-group">
                    <span className="field-label">CORREO ELECTRÓNICO *</span>
                    <input
                      type="email"
                      className="editorial-input editorial-input-sm"
                      placeholder="contacto@empresa.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, email: e.target.value }))
                      }
                      autoComplete="email"
                      required
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {isCompany && step === 2 && (
            <div className="question-pane" key="c-job">
              <h2 className="question-title">¿Cuál es tu cargo en la empresa?</h2>
              <p className="question-subtitle">
                Esto nos ayuda a conectarte con el contacto adecuado de nuestro equipo comercial.
              </p>

              <div className="options-grid options-grid-2">
                {COMPANY_JOB_TITLES.map((item, idx) => {
                  const selected = formData.jobTitle === item.label
                  return (
                    <button
                      type="button"
                      key={item.label}
                      className={`choice-card ${selected ? 'is-selected' : ''}`}
                      onClick={() => handleSelectJobTitle(item.label)}
                      aria-pressed={selected}
                    >
                      <span className="choice-keycap">{LETTERS[idx]}</span>
                      <span className="choice-label">{item.label}</span>
                      <span className="choice-tag">{item.tag}</span>
                    </button>
                  )
                })}
              </div>

              {formData.jobTitle === 'Otro cargo' && (
                <div className="inline-other-wrap">
                  <input
                    type="text"
                    className="editorial-input editorial-input-sm"
                    placeholder="Indica tu cargo..."
                    value={formData.customJobTitle}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        customJobTitle: e.target.value,
                      }))
                    }
                    autoFocus
                  />
                </div>
              )}
            </div>
          )}

          {isCompany && step === 3 && (
            <div className="question-pane" key="c-industry">
              <h2 className="question-title">
                ¿En qué área o sector se desempeña tu empresa?
              </h2>
              <p className="question-subtitle">
                Buscamos curar un ecosistema diverso de marcas, tecnología y servicios digitales.
              </p>

              <div className="options-grid options-grid-2">
                {COMPANY_INDUSTRIES.map((sector, idx) => {
                  const selected = formData.industry === sector
                  return (
                    <button
                      type="button"
                      key={sector}
                      className={`choice-card ${selected ? 'is-selected' : ''}`}
                      onClick={() => handleSelectIndustry(sector)}
                      aria-pressed={selected}
                    >
                      <span className="choice-keycap">{LETTERS[idx]}</span>
                      <span className="choice-label">{sector}</span>
                      <span className="choice-check" aria-hidden="true">
                        {selected ? '✓' : ''}
                      </span>
                    </button>
                  )
                })}
              </div>

              {formData.industry === 'Otro sector' && (
                <div className="inline-other-wrap">
                  <input
                    type="text"
                    className="editorial-input editorial-input-sm"
                    placeholder="Indica el sector de tu empresa..."
                    value={formData.customIndustry}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        customIndustry: e.target.value,
                      }))
                    }
                    autoFocus
                  />
                </div>
              )}
            </div>
          )}

          {isCompany && step === 4 && (
            <div className="question-pane" key="c-goals">
              <h2 className="question-title">
                ¿Cómo te gustaría participar en eCOM 2027?
              </h2>
              <p className="question-subtitle">
                Puedes seleccionar una o varias opciones según los objetivos de tu marca.
              </p>

              <div className="options-stack">
                {COMPANY_GOALS.map((item, idx) => {
                  const selected = formData.participationGoals.includes(item.value)
                  return (
                    <button
                      type="button"
                      key={item.value}
                      className={`choice-card choice-card-tall ${selected ? 'is-selected' : ''}`}
                      onClick={() => toggleCompanyGoal(item.value)}
                      aria-pressed={selected}
                    >
                      <span className="choice-keycap">{LETTERS[idx]}</span>
                      <span className="choice-text-col">
                        <span className="choice-label">{item.value}</span>
                        <span className="choice-sub">{item.sub}</span>
                      </span>
                      <span className="choice-tag">{item.badge}</span>
                      <span className="choice-check" aria-hidden="true">
                        {selected ? '✓' : '+'}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {isCompany && step === 5 && (
            <div className="question-pane" key="c-size">
              <h2 className="question-title">
                ¿Qué tamaño tiene tu empresa actualmente?
              </h2>
              <p className="question-subtitle">
                Último paso para asignarte lugar en la lista de espera empresarial 2027.
              </p>

              <div className="options-stack">
                {COMPANY_SIZES.map((item, idx) => {
                  const selected = formData.companySize === item.value
                  return (
                    <button
                      type="button"
                      key={item.value}
                      className={`choice-card choice-card-tall ${selected ? 'is-selected' : ''}`}
                      onClick={() => handleSelectCompanySize(item.value)}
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
                {step === TOTAL_STEPS - 1
                  ? isCompany
                    ? 'SOLICITAR PRESELECCIÓN'
                    : 'VALIDAR MI PERFIL'
                  : 'SIGUIENTE'}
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
