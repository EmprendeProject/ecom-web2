// Vercel Function: recibe un registro del formulario y lo crea en Pancake CRM.
// Asistentes → tabla "lead" (Prospecto). Empresas → tabla "account" (Empresa).
// La API key solo existe en las variables de entorno del servidor, nunca en el navegador.

const PANCAKE_BASE = 'https://crm.pancake.vn/api/workspaces'
const SCHEMA_TTL_MS = 10 * 60 * 1000
const REQUEST_TIMEOUT_MS = 10_000
const MAX_TEXT = 200
const MAX_LIST = 10
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id']

// Opciones del formulario cuyo texto no coincide con la opción equivalente en Pancake.
const OPTION_ALIASES = {
  'tengo tienda ecommerce': 'tengo tienda online',
}

let schemaCache = { at: 0, tables: null }

function normalize(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

function text(value, max = MAX_TEXT) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function textList(value) {
  return Array.isArray(value) ? value.map((v) => text(v)).filter(Boolean).slice(0, MAX_LIST) : []
}

function parseSubmission(body) {
  if (!body || typeof body !== 'object') return null

  const audienceType = body.audienceType
  const name = text(body.name)
  const phone = text(body.phone, 40)
  const email = text(body.email)
  if (audienceType !== 'attendee' && audienceType !== 'company') return null
  if (name.length < 2 || phone.replace(/\D/g, '').length < 7 || !EMAIL_RE.test(email)) return null

  const utm = {}
  for (const key of UTM_KEYS) {
    const value = text(body.utm?.[key])
    if (value) utm[key] = value
  }

  if (audienceType === 'attendee') {
    return {
      audienceType,
      name,
      phone,
      email,
      utm,
      city: text(body.city),
      role: text(body.role),
      attendedBefore: text(body.attendedBefore),
      topics: textList(body.topics),
    }
  }

  const companyName = text(body.companyName)
  if (companyName.length < 2) return null
  return {
    audienceType,
    name,
    phone,
    email,
    utm,
    companyName,
    jobTitle: text(body.jobTitle),
    industry: text(body.industry),
    participationGoals: textList(body.participationGoals),
    companySize: text(body.companySize),
  }
}

// Claves = nombres internos de los campos en Pancake (GET /workspaces/:id/tables).
function buildSpec(data, pageUrl) {
  if (data.audienceType === 'attendee') {
    return {
      table: 'lead',
      notesField: 'note',
      notes: [],
      record: {
        name: data.name,
        phone_number: data.phone,
        email: data.email,
        desde_que_ciudad_nos_acompaaras: data.city,
        en_que_area_trabajas: data.role,
        has_asistido_antes_a_ecom: data.attendedBefore,
        cual_es_el_tema_que_mas_te_interesa: data.topics,
        link: pageUrl,
        ...data.utm,
      },
    }
  }

  // La tabla Empresa no tiene campos UTM: van en la descripción.
  const utmNotes = Object.entries(data.utm).map(([key, value]) => `${key}: ${value}`)
  return {
    table: 'account',
    notesField: 'description',
    notes: [pageUrl && `Registro desde: ${pageUrl}`, ...utmNotes].filter(Boolean),
    record: {
      name: data.name,
      nombre_de_la_empresa: data.companyName,
      phone_number: data.phone,
      email: data.email,
      cual_es_tu_cargo_en_la_empresa: data.jobTitle,
      en_que_area_o_sector_se_desempea_tu_empresa: data.industry,
      como_te_gustaria_participar_en_ecom_2027: data.participationGoals,
      que_tamao_tiene_tu_empresa_actualmente: data.companySize,
    },
  }
}

function pancakeUrl(path) {
  const workspaceId = encodeURIComponent(process.env.PANCAKE_WORKSPACE_ID)
  const apiKey = encodeURIComponent(process.env.PANCAKE_API_KEY)
  return `${PANCAKE_BASE}/${workspaceId}${path}?api_key=${apiKey}`
}

async function getTableFields(tableName) {
  if (!schemaCache.tables || Date.now() - schemaCache.at > SCHEMA_TTL_MS) {
    const response = await fetch(pancakeUrl('/tables'), {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    const body = await response.json().catch(() => null)
    if (!response.ok || !Array.isArray(body?.data)) {
      throw new Error(`No se pudo leer el esquema de Pancake (HTTP ${response.status})`)
    }
    schemaCache = { at: Date.now(), tables: body.data }
  }

  const table = schemaCache.tables.find((t) => t.name === tableName)
  if (!table) throw new Error(`La tabla "${tableName}" no existe en Pancake`)

  const fields = table.sections.flatMap((section) => section.fields)
  return new Map(fields.filter((f) => !f.is_removed).map((f) => [f.name, f]))
}

// Pancake rechaza el registro completo si una opción de selección no existe,
// así que solo se envían opciones válidas; el resto se guarda como texto en las notas.
function resolveRecord(record, fields) {
  const resolved = {}
  const leftovers = []

  for (const [key, value] of Object.entries(record)) {
    const isEmpty = value == null || value === '' || (Array.isArray(value) && value.length === 0)
    if (isEmpty) continue

    const field = fields.get(key)
    if (!field) {
      leftovers.push(`${key}: ${[value].flat().join(', ')}`)
      continue
    }

    const options = field.select_options
    if (!options?.length) {
      resolved[key] = value
      continue
    }

    const matched = []
    const missing = []
    for (const item of [value].flat()) {
      const target = OPTION_ALIASES[normalize(item)] ?? normalize(item)
      const option = options.find((o) => normalize(o.value) === target)
      if (option) matched.push(option.value)
      else missing.push(item)
    }

    if (matched.length) resolved[key] = Array.isArray(value) ? matched : matched[0]
    if (missing.length) leftovers.push(`${field.label}: ${missing.join(', ')}`)
  }

  return { resolved, leftovers }
}

function withNotes(record, notesField, lines) {
  if (!lines.length) return record
  return { ...record, [notesField]: lines.join('\n') }
}

async function createRecord(table, record) {
  const response = await fetch(pancakeUrl(`/${table}/records`), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ record }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
  const body = await response.json().catch(() => null)
  if (response.ok && body?.success !== false) {
    return { ok: true, id: body?.data?.id }
  }
  return { ok: false, status: response.status, message: body?.message || `HTTP ${response.status}` }
}

// Reintento cuando Pancake responde 422:
// - campo único repetido (p. ej. "[phone_number] ... already exists"): se quita ese campo y su valor va a las notas;
// - cualquier otro error de validación: solo nombre y correo, y todas las respuestas en las notas.
function fallbackRecord(record, notes, notesField, message, fields) {
  const duplicated = /^\[(\w+)\]/.exec(message)?.[1]
  if (duplicated && duplicated in record) {
    const { [duplicated]: droppedValue, ...rest } = record
    const label = fields.get(duplicated)?.label || duplicated
    return withNotes(rest, notesField, [
      ...notes,
      `${label}: ${droppedValue} (ya existe en otro registro)`,
    ])
  }

  const summary = Object.entries(record)
    .filter(([key]) => key !== 'name' && key !== 'email' && key !== notesField)
    .map(([key, value]) => `${fields.get(key)?.label || key}: ${[value].flat().join(', ')}`)
  return withNotes({ name: record.name, email: record.email }, notesField, [...notes, ...summary])
}

function readJsonBody(req) {
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body)
    } catch {
      return null
    }
  }
  return req.body
}

function isSameOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return true
  try {
    return new URL(origin).host === req.headers.host
  } catch {
    return false
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, error: 'Método no permitido' })
  }
  if (!isSameOrigin(req)) {
    return res.status(403).json({ ok: false, error: 'Origen no permitido' })
  }
  if (!process.env.PANCAKE_API_KEY || !process.env.PANCAKE_WORKSPACE_ID) {
    console.error('[crm-lead] Faltan PANCAKE_API_KEY o PANCAKE_WORKSPACE_ID')
    return res.status(500).json({ ok: false, error: 'CRM no configurado' })
  }

  const data = parseSubmission(readJsonBody(req))
  if (!data) {
    return res.status(400).json({ ok: false, error: 'Datos inválidos' })
  }

  try {
    const spec = buildSpec(data, text(req.headers.referer, 500))
    const fields = await getTableFields(spec.table)
    const { resolved, leftovers } = resolveRecord(spec.record, fields)
    const notes = [...spec.notes, ...leftovers]

    let result = await createRecord(spec.table, withNotes(resolved, spec.notesField, notes))
    if (!result.ok && result.status === 422) {
      console.warn(`[crm-lead] ${spec.table}: ${result.message}. Reintentando.`)
      const retry = fallbackRecord(resolved, notes, spec.notesField, result.message, fields)
      result = await createRecord(spec.table, retry)
    }

    if (!result.ok) {
      console.error(`[crm-lead] ${spec.table}: ${result.message}`)
      return res.status(502).json({ ok: false, error: 'No se pudo crear el registro en el CRM' })
    }

    return res.status(200).json({ ok: true, id: result.id })
  } catch (error) {
    console.error('[crm-lead]', error?.message || error)
    return res.status(502).json({ ok: false, error: 'No se pudo conectar con el CRM' })
  }
}
