const SUPABASE_URL = (
  import.meta.env.VITE_SUPABASE_URL || 'https://zbtrljtcqogdugzwzfpc.supabase.co'
).replace(/\/$/, '')

const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_PoiwQ-m0xlVRYRxnZs-94Q_PIfoxs89'

async function callSupabaseRpc(functionName, payload) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${functionName}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    let detail = `Error ${response.status}`
    try {
      const errBody = await response.json()
      if (errBody?.message) detail = errBody.message
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(detail)
  }

  return response.json()
}

export async function submitAttendeeRegistration(data) {
  return callSupabaseRpc('submit_attendee_v2', {
    p_name: data.name,
    p_phone: data.phone,
    p_email: data.email,
    p_city: data.city,
    p_role: data.role,
    p_attended_before: data.attendedBefore,
    p_topics: data.topics,
  })
}

export async function submitCompanyRegistration(data) {
  const queueNumber = await callSupabaseRpc('submit_company_v2', {
    p_company_name: data.companyName,
    p_representative_name: data.name,
    p_phone: data.phone,
    p_email: data.email,
    p_job_title: data.jobTitle,
    p_industry: data.industry,
    p_participation_goals: data.participationGoals,
    p_company_size: data.companySize,
  })

  const parsed = Number(queueNumber)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 35
}
