# ECOM Venezuela — sitio web

Web del evento ECOM Venezuela. Stack: React 19 + Vite, lint con oxlint (`npm run dev`, `npm run build`, `npm run lint`).

El contenido del sitio está en español. Desplegado en Vercel (`ecom-web2-ivory.vercel.app`), que publica automáticamente cada push a `main` en GitHub.

## Formulario y leads

Cada registro del formulario ([QualificationFormStage.jsx](src/components/QualificationFormStage.jsx)) se envía a dos sitios:

1. **Supabase** (`src/lib/supabase.js`): RPCs `submit_attendee_v2` / `submit_company_v2`. Es el respaldo; si falla, el usuario ve el error y puede reintentar.
2. **Pancake CRM** (`src/lib/crm.js` → función de Vercel [api/crm-lead.js](api/crm-lead.js)): en segundo plano; si falla, el usuario no lo ve.
   - Asistentes → tabla `lead` (en la UI: "Prospecto"). Empresas → tabla `account` (en la UI: "Empresa").
   - API: `https://crm.pancake.vn/api/workspaces/{PANCAKE_WORKSPACE_ID}/...?api_key=...`. Variables de entorno `PANCAKE_API_KEY` y `PANCAKE_WORKSPACE_ID` (en `.env.local` y en Vercel). Nunca exponer la key en el frontend (no usar prefijo `VITE_`).
   - Los campos se mapean por su nombre interno en Pancake (`GET /workspaces/{id}/tables`).
   - **Si cambias opciones del formulario** (rol, temas, sector, participación, tamaño), crea la misma opción en el CRM: Pancake rechaza valores de selección que no existen, así que la función los guarda como texto en `note` / `description` en lugar del campo. Las diferencias de mayúsculas y acentos se toleran; los alias van en `OPTION_ALIASES`.
   - En `account` el teléfono es único: si se repite, el registro se crea sin teléfono y el número queda en `description`.
   - `npm run dev` no sirve `/api`; para probar la función en local usar `vercel dev`.

## Información del evento

Antes de cambiar textos o secciones, tener en cuenta la información oficial del evento:

@docs/evento.md
