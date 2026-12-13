// Exact 1:1 real-world metric scale matching plano completo.png (2980 x 2268, aspect 1.31393)
export const VENUE_CONFIG = {
  planeWidth: 122,
  planeDepth: 92.85,
}

export const STAND_VERSIONS = {
  clasico: {
    id: 'clasico',
    shortLabel: 'Modelo 1 · Clásico',
    name: 'Stand Clásico (3×2.5 m)',
    colorHex: '#67d8ea',
    colorInt: 0x67d8ea,
    width: 3.1,
    depth: 2.35,
    height: 2.6,
    features: [
      'Estructura perimetral en U blanco mate con techo abierto',
      'Cenefa superior con 8 focos LED cálidos empotrados',
      'Gráfica envolvente de gran formato en 3 paredes interiores',
      'Panel de acento morado con pantalla vertical LED',
      'Counter morado con logo e en relieve 3D y repisa interna',
      '1 mesa alta tipo cóctel y 2 taburetes blancos cromados',
    ],
  },
  esquina: {
    id: 'esquina',
    shortLabel: 'Modelo 2 · Esquina',
    name: 'Stand Esquina Compacto (2.2×2.2 m)',
    colorHex: '#8b9eff',
    colorInt: 0x8b9eff,
    width: 2.25,
    depth: 2.15,
    height: 2.55,
    features: [
      'Diseño abierto a 2 pasillos en L para islas esquineras',
      'Estructura blanca mate con cenefa en L y 5 focos LED cálidos',
      'Mural principal + panel lateral morado con pantalla vertical LED',
      'Counter compacto morado con logo e orientado a esquina',
      '1 mesa alta tipo cóctel y 2 taburetes blancos cromados',
    ],
  },
  premium: {
    id: 'premium',
    shortLabel: 'Modelo 3 · Premium',
    name: 'Stand Premium Lounge (3.5×2.6 m)',
    colorHex: '#f57644',
    colorInt: 0xf57644,
    width: 3.45,
    depth: 2.55,
    height: 2.75,
    features: [
      'Formato amplio frente a la zona Lounge y Tarima DJ',
      'Estructura blanca con cenefa frontal iluminada y 10 focos LED',
      'Pared de acento morada ampliada con pantalla panorámica LED',
      'Counter ejecutivo morado con franja LED inferior y logo e 3D',
      'Zona lounge con sofá curvo, mesa baja + mesa alta y 2 taburetes',
    ],
  },
}

const DEG = Math.PI / 180

export function uvToWorld(u, v) {
  return {
    x: (u - 0.5) * VENUE_CONFIG.planeWidth,
    z: (v - 0.5) * VENUE_CONFIG.planeDepth,
  }
}

// All 27 available numbered stands extracted with sub-pixel precision from plano completo.png
export const AVAILABLE_STANDS = [
  // Left perimeter corridor (#2 - #5) — facing inward right-down (+70°)
  { id: '2', number: 2, u: 0.2689, v: 0.5133, yaw: 70 * DEG, defaultVersion: 'clasico', zone: 'Pasillo Izquierdo' },
  { id: '3', number: 3, u: 0.2772, v: 0.4798, yaw: 70 * DEG, defaultVersion: 'clasico', zone: 'Pasillo Izquierdo' },
  { id: '4', number: 4, u: 0.2854, v: 0.4481, yaw: 70 * DEG, defaultVersion: 'clasico', zone: 'Pasillo Izquierdo' },
  { id: '5', number: 5, u: 0.2937, v: 0.4163, yaw: 70 * DEG, defaultVersion: 'clasico', zone: 'Pasillo Izquierdo' },

  // Upper-left 2x2 quad island (#10, #11, #12) — Esquina
  { id: '10', number: 10, u: 0.3844, v: 0.3264, yaw: 70 * DEG, defaultVersion: 'esquina', zone: 'Isla Central Norte' },
  { id: '11', number: 11, u: 0.3641, v: 0.3422, yaw: -110 * DEG, defaultVersion: 'esquina', zone: 'Isla Central Norte' },
  { id: '12', number: 12, u: 0.3805, v: 0.3491, yaw: -20 * DEG, defaultVersion: 'esquina', zone: 'Isla Central Norte' },

  // Mid-left & lower-left 2-pack islands (#13, #15, #16) — Clásico
  { id: '13', number: 13, u: 0.3472, v: 0.4002, yaw: -110 * DEG, defaultVersion: 'clasico', zone: 'Isla Central Oeste' },
  { id: '15', number: 15, u: 0.3309, v: 0.4657, yaw: -110 * DEG, defaultVersion: 'clasico', zone: 'Isla Sur Oeste' },
  { id: '16', number: 16, u: 0.3477, v: 0.4736, yaw: 70 * DEG, defaultVersion: 'clasico', zone: 'Isla Sur Oeste' },

  // Lower-center-left 2x2 quad island (#18, #20, #21) — Esquina
  { id: '18', number: 18, u: 0.388, v: 0.5009, yaw: -110 * DEG, defaultVersion: 'esquina', zone: 'Isla Frente Auditorio' },
  { id: '20', number: 20, u: 0.3925, v: 0.4778, yaw: -110 * DEG, defaultVersion: 'esquina', zone: 'Isla Frente Auditorio' },
  { id: '21', number: 21, u: 0.4123, v: 0.4872, yaw: 70 * DEG, defaultVersion: 'esquina', zone: 'Isla Frente Auditorio' },

  // Lower-right tilted 2x2 quad island (#28, #29) — Esquina
  { id: '28', number: 28, u: 0.5304, v: 0.4925, yaw: -135 * DEG, defaultVersion: 'esquina', zone: 'Isla Frente Entrada' },
  { id: '29', number: 29, u: 0.5444, v: 0.4769, yaw: -45 * DEG, defaultVersion: 'esquina', zone: 'Isla Frente Entrada' },

  // Right tilted 2-pack islands (#34, #36) — Clásico
  { id: '34', number: 34, u: 0.5975, v: 0.4142, yaw: 44 * DEG, defaultVersion: 'clasico', zone: 'Isla Este' },
  { id: '36', number: 36, u: 0.5558, v: 0.3635, yaw: 44 * DEG, defaultVersion: 'clasico', zone: 'Isla Este' },

  // Right perimeter wall (#44, #45, #47, #48) — Clásico facing inward down-left (-46°)
  { id: '44', number: 44, u: 0.6283, v: 0.3882, yaw: -46 * DEG, defaultVersion: 'clasico', zone: 'Pasillo Derecho' },
  { id: '45', number: 45, u: 0.6102, v: 0.3634, yaw: -46 * DEG, defaultVersion: 'clasico', zone: 'Pasillo Derecho' },
  { id: '47', number: 47, u: 0.574, v: 0.3144, yaw: -46 * DEG, defaultVersion: 'clasico', zone: 'Pasillo Derecho' },
  { id: '48', number: 48, u: 0.555, v: 0.2891, yaw: -46 * DEG, defaultVersion: 'clasico', zone: 'Pasillo Derecho' },

  // Top Lounge / DJ Apex (#50 - #55) — Premium Lounge
  { id: '50', number: 50, u: 0.4655, v: 0.1743, yaw: -46 * DEG, defaultVersion: 'premium', zone: 'Zona Lounge & DJ' },
  { id: '51', number: 51, u: 0.4442, v: 0.1483, yaw: -46 * DEG, defaultVersion: 'premium', zone: 'Zona Lounge & DJ' },
  { id: '52', number: 52, u: 0.4053, v: 0.1394, yaw: 22 * DEG, defaultVersion: 'premium', zone: 'Zona Lounge & DJ' },
  { id: '53', number: 53, u: 0.3771, v: 0.1516, yaw: 22 * DEG, defaultVersion: 'premium', zone: 'Zona Lounge & DJ' },
  { id: '54', number: 54, u: 0.3538, v: 0.1872, yaw: 70 * DEG, defaultVersion: 'premium', zone: 'Zona Lounge & DJ' },
  { id: '55', number: 55, u: 0.3455, v: 0.222, yaw: 70 * DEG, defaultVersion: 'premium', zone: 'Zona Lounge & DJ' },
]

// All 29 occupied (red) stands extracted directly from plano completo.png
export const OCCUPIED_STANDS = [
  // Left wall occupied
  { id: 'occ-1', u: 0.2607, v: 0.5458, yaw: 70 * DEG, w: 3.05, d: 2.25 },
  { id: 'occ-6', u: 0.3019, v: 0.3834, yaw: 70 * DEG, w: 3.05, d: 2.25 },
  { id: 'occ-7', u: 0.31, v: 0.3511, yaw: 70 * DEG, w: 3.05, d: 2.25 },
  { id: 'occ-8', u: 0.3182, v: 0.3189, yaw: 70 * DEG, w: 3.05, d: 2.25 },
  // Right wall occupied
  { id: 'occ-49', u: 0.5364, v: 0.2654, yaw: -46 * DEG, w: 3.05, d: 2.25 },
  { id: 'occ-46', u: 0.5911, v: 0.3378, yaw: -46 * DEG, w: 3.05, d: 2.25 },
  { id: 'occ-43', u: 0.646, v: 0.4105, yaw: -46 * DEG, w: 3.05, d: 2.25 },
  { id: 'occ-42', u: 0.6647, v: 0.4356, yaw: -46 * DEG, w: 3.05, d: 2.25 },
  { id: 'occ-41', u: 0.6826, v: 0.4594, yaw: -46 * DEG, w: 3.05, d: 2.25 },
  // Quad & 2-pack occupied units
  { id: 'occ-9', u: 0.3691, v: 0.3194, yaw: -110 * DEG, w: 2.25, d: 2.05 },
  { id: 'occ-14', u: 0.3651, v: 0.4076, yaw: 70 * DEG, w: 3.05, d: 2.25 },
  { id: 'occ-19', u: 0.4057, v: 0.5083, yaw: 70 * DEG, w: 2.25, d: 2.05 },
  { id: 'occ-c1', u: 0.4099, v: 0.416, yaw: -110 * DEG, w: 3.05, d: 2.25 },
  { id: 'occ-c2', u: 0.4268, v: 0.4233, yaw: 70 * DEG, w: 3.05, d: 2.25 },
  // Upper-right 2x2 occupied quad
  { id: 'occ-q1', u: 0.498, v: 0.2972, yaw: 45 * DEG, w: 2.25, d: 2.15 },
  { id: 'occ-q2', u: 0.5107, v: 0.3137, yaw: 45 * DEG, w: 2.25, d: 2.15 },
  { id: 'occ-q3', u: 0.4863, v: 0.3143, yaw: -135 * DEG, w: 2.25, d: 2.15 },
  { id: 'occ-q4', u: 0.4985, v: 0.3302, yaw: -135 * DEG, w: 2.25, d: 2.15 },
  // Mid-center-right 2-pack occupied
  { id: 'occ-m1', u: 0.5076, v: 0.4089, yaw: 45 * DEG, w: 3.05, d: 2.25 },
  { id: 'occ-m2', u: 0.4939, v: 0.4242, yaw: -135 * DEG, w: 3.05, d: 2.25 },
  // East 2-pack occupied halves
  { id: 'occ-35', u: 0.5438, v: 0.3807, yaw: -135 * DEG, w: 3.05, d: 2.25 },
  { id: 'occ-33', u: 0.5853, v: 0.4325, yaw: -135 * DEG, w: 3.05, d: 2.25 },
  // Lower-right quad occupied halves
  { id: 'occ-30', u: 0.556, v: 0.4924, yaw: 45 * DEG, w: 2.25, d: 2.15 },
  { id: 'occ-31', u: 0.5425, v: 0.5082, yaw: -135 * DEG, w: 2.25, d: 2.15 },
  // Larger standalone & pair occupied islands
  { id: 'occ-big-bl', u: 0.3206, v: 0.5345, yaw: 70 * DEG, w: 3.45, d: 3.45 },
  { id: 'occ-big-uc', u: 0.4465, v: 0.3481, yaw: 7 * DEG, w: 3.45, d: 3.45 },
  { id: 'occ-big-lc', u: 0.4659, v: 0.4815, yaw: 7 * DEG, w: 3.45, d: 3.45 },
  { id: 'occ-big-r1', u: 0.6323, v: 0.4846, yaw: 40 * DEG, w: 3.45, d: 3.35 },
  { id: 'occ-big-r2', u: 0.6154, v: 0.5107, yaw: 40 * DEG, w: 3.45, d: 3.35 },
]
