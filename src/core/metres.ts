/** Distances: a project keeps the units of the game, people read and write metres. */
import type { Field, L } from './schema.ts'
export const PERM = 39.37
/** the fields that are a distance carry this unit */
export const far = (f: Pick<Field, 'unit' | 'unitOf'>, d: Record<string, any> = {}): boolean => (f.unitOf ? f.unitOf(d) : f.unit) === 'birim'
/** one digit behind the point is enough: 4 inches */
export const metres = (u: number): number => +(u / PERM).toFixed(1)
/** back to the units of the game, inside the limits of the field */
export const units = (m: number, f?: Pick<Field, 'min' | 'max'>): number => Math.min(f?.max ?? 1e9, Math.max(f?.min ?? -1e9, Math.round(m * PERM)))
const round = (u: number) => { const m = u / PERM; return m >= 20 ? Math.round(m) : +m.toFixed(1) }
/** for sentences: "18 metre", "18 m" */
export const metreSay = (u: number): L => [`${String(round(u)).replace('.', ',')} metre`, `${round(u)} m`]
export const metreTag = (u: number): L => [`${String(round(u)).replace('.', ',')} m`, `${round(u)} m`]
/** the same for a height */
export function tallAs(u: number): L {
  const m = u / PERM; if (m <= 0) return ['', '']; if (m < 1.2) return ['bel hizası', 'waist high']; if (m < 2.3) return ['bir insan boyu', 'as high as a man']; if (m < 4.5) return ['tek katlı ev kadar', 'as high as a small house']
  const n = Math.round(m / 3); return [`${n} katlı bina kadar`, `as high as a building of ${n} floors`]
}
/** what such a distance looks like: a size everybody knows */
export function likeWhat(u: number): L {
  const m = u / PERM
  if (m <= 0) return ['', '']
  if (m < 1.5) return ['kol boyu kadar', "about an arm's length"]
  if (m < 3) return ['iki üç adım', 'two or three steps']
  if (m < 7) return ['bir oda boyu', 'the length of a room']
  if (m < 14) return ['bir ev boyu', 'the length of a house']
  if (m < 28) return ['karşı kaldırım, yan ev', 'across the street, the house next door']
  if (m < 60) return ['yarım futbol sahası', 'half a football pitch']
  if (m < 140) return ['bir futbol sahası boyu', 'the length of a football pitch']
  const n = Math.round(m / 100); return [`${n} futbol sahası boyu`, `the length of ${n} football pitches`]
}
