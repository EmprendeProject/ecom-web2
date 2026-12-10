// Envía el registro a Pancake CRM a través de la función de Vercel (api/crm-lead.js).
// La llave del CRM vive en el servidor; desde aquí solo se llama a /api/crm-lead.

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id']

function readUtmParams() {
  const params = new URLSearchParams(window.location.search)
  const utm = {}
  for (const key of UTM_KEYS) {
    const value = params.get(key)
    if (value) utm[key] = value
  }
  return utm
}

export async function sendLeadToCrm(payload) {
  const response = await fetch('/api/crm-lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, utm: readUtmParams() }),
    keepalive: true,
  })

  if (!response.ok) {
    throw new Error(`CRM ${response.status}`)
  }
}
