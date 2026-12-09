export const PRICE = 3000
export const ALIAS = 'lola.fotos.demo'
export const BRAND = 'Lola Rosende Bilbao'

export const DESIGNS = [
  { id: 1, slug: 'diseno-1', name: 'Oscuro cinematográfico', desc: 'Fondo negro, galería tipo mosaico y acentos dorados.', swatch: ['#0b0b0e', '#d9b46a', '#f2efe9'] },
  { id: 2, slug: 'diseno-2', name: 'Minimalista claro', desc: 'Mucho aire, cuadrícula ordenada y tipografía limpia.', swatch: ['#ffffff', '#111111', '#e9e9e6'] },
  { id: 3, slug: 'diseno-3', name: 'Editorial de revista', desc: 'Portada grande, serif elegante y maquetación de revista.', swatch: ['#f4efe6', '#b3261e', '#1b1b1b'] },
  { id: 4, slug: 'diseno-4', name: 'Cálido y colorido', desc: 'Colores alegres, tarjetas redondeadas y fotos tipo polaroid.', swatch: ['#fff3e0', '#ff6b4a', '#7c4dff'] },
  { id: 5, slug: 'diseno-5', name: 'Blanco y negro clásico', desc: 'Hoja de contactos en blanco y negro, estilo fotográfico clásico.', swatch: ['#ffffff', '#000000', '#8a8a8a'] },
]

export const EVENTS = [
  { id: 'e489', name: 'Egresados Escuela 489', date: '14 de noviembre de 2026', key: '489-2026', hue: 20 },
  { id: 'e969', name: 'Egresados Jardín 969', date: '5 de diciembre de 2026', key: '969-2026', hue: 200 },
]

export const money = (n) => '$' + n.toLocaleString('es-AR')

// ---------- Fotos de ejemplo (SVG generados, locales) ----------
const SIZES = [
  [800, 1000], [1000, 680], [800, 800], [680, 1000], [1000, 700], [800, 1000],
  [1000, 660], [800, 800], [700, 1000], [1000, 720], [800, 1000], [1000, 667],
]

function rng(seed) {
  let s = seed * 9301 + 49297
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

function makeSvg(i, hue) {
  const [w, h] = SIZES[i]
  const r = rng(i + 3)
  const h1 = (hue + i * 37) % 360
  const h2 = (h1 + 40 + r() * 60) % 360
  let shapes = ''
  shapes += `<circle cx="${w * (0.25 + r() * 0.5)}" cy="${h * (0.2 + r() * 0.2)}" r="${Math.min(w, h) * (0.12 + r() * 0.1)}" fill="hsl(${(h1 + 180) % 360} 90% 85%)" opacity=".85"/>`
  for (let k = 0; k < 3; k++) {
    const y = h * (0.5 + k * 0.17)
    const a = h * (0.05 + r() * 0.08)
    shapes += `<path d="M0 ${y} Q ${w * 0.25} ${y - a} ${w * 0.5} ${y} T ${w} ${y} V ${h} H 0 Z" fill="hsl(${(h2 + k * 20) % 360} ${55 + k * 8}% ${48 - k * 12}%)" opacity=".92"/>`
  }
  // siluetas simples (personas de ejemplo)
  const n = 2 + Math.floor(r() * 3)
  for (let k = 0; k < n; k++) {
    const x = w * (0.2 + (0.6 * (k + r() * 0.5)) / n)
    const base = h * (0.82 + r() * 0.1)
    const s = Math.min(w, h) * (0.07 + r() * 0.03)
    shapes += `<g fill="hsl(${h1} 30% 12%)" opacity=".85"><circle cx="${x}" cy="${base - s * 3.6}" r="${s * 0.6}"/><path d="M${x - s} ${base} q0 ${-s * 2.2} ${s} ${-s * 2.2} q${s} 0 ${s} ${s * 2.2} Z"/></g>`
  }
  for (let k = 0; k < 14; k++) {
    shapes += `<rect x="${r() * w}" y="${r() * h * 0.6}" width="${6 + r() * 10}" height="${6 + r() * 10}" fill="hsl(${r() * 360} 90% 70%)" opacity=".7" transform="rotate(${r() * 90} ${w / 2} ${h / 2})"/>`
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="hsl(${h1} 80% 62%)"/><stop offset="1" stop-color="hsl(${h2} 70% 30%)"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/>${shapes}</svg>`
  return { src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), w, h }
}

const cache = {}
export function getPhotos(eventId) {
  if (cache[eventId]) return cache[eventId]
  const ev = EVENTS.find((e) => e.id === eventId)
  cache[eventId] = SIZES.map((_, i) => ({
    id: `${eventId}-${i + 1}`,
    n: i + 1,
    title: `Foto ${String(i + 1).padStart(2, '0')}`,
    ...makeSvg(i, ev.hue),
  }))
  return cache[eventId]
}

// ---------- Marca de agua (teselado diagonal, superposición CSS) ----------
const LOGO_INNER =
  '<circle cx="14" cy="14" r="12" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M10 7v14h9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
const one = (x, y) =>
  `<g transform="translate(${x} ${y}) rotate(-30)" stroke="#000" stroke-opacity=".55" paint-order="stroke">` +
  `<g transform="translate(0 -14)">${LOGO_INNER}</g>` +
  `<text x="34" y="6" font-family="Arial,Helvetica,sans-serif" font-size="19" font-weight="700" fill="#fff" stroke-width="3" stroke-linejoin="round">Lola Rosende Bilbao</text></g>`
const tile = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="260"><g opacity=".85">${one(10, 232)}${one(205, 120)}</g></svg>`
export const WATERMARK_URL = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(tile)}")`


// ---------- Comprobante de ejemplo (genérico, sin datos bancarios) ----------
export function receiptUrl(total) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="480" viewBox="0 0 360 480" font-family="Arial,Helvetica,sans-serif"><rect width="360" height="480" fill="#f4f6f8"/><rect x="20" y="20" width="320" height="440" rx="14" fill="#fff" stroke="#d5dae0"/><circle cx="180" cy="76" r="26" fill="#2e9e5b"/><path d="M167 76l10 10 18-20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><text x="180" y="132" text-anchor="middle" font-size="20" font-weight="700" fill="#222">Transferencia realizada</text><text x="180" y="158" text-anchor="middle" font-size="12" fill="#888">COMPROBANTE DE EJEMPLO</text><text x="180" y="214" text-anchor="middle" font-size="34" font-weight="700" fill="#222">${money(total)}</text><line x1="40" y1="250" x2="320" y2="250" stroke="#e5e8ec"/><text x="40" y="282" font-size="13" fill="#888">Para</text><text x="320" y="282" text-anchor="end" font-size="13" fill="#222">lola.fotos.demo</text><text x="40" y="316" font-size="13" fill="#888">Concepto</text><text x="320" y="316" text-anchor="end" font-size="13" fill="#222">Fotos de evento</text><text x="40" y="350" font-size="13" fill="#888">Operación</text><text x="320" y="350" text-anchor="end" font-size="13" fill="#222">N.º 000000 (demo)</text><rect x="40" y="390" width="280" height="40" rx="8" fill="#eef1f4"/><text x="180" y="415" text-anchor="middle" font-size="12" fill="#999">Imagen genérica · sin datos reales</text></svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}
