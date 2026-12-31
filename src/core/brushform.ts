/** The forms of the brush that raises, lowers and paints the ground. */
import type { L } from './schema.ts'
export type Form = 'round' | 'oval' | 'square' | 'strip' | 'tri' | 'diamond' | 'hex' | 'star'
/** r: size, s: strength, f: form, a: turned by, hard: the same strength up to the edge */
export interface Brush { r: number; s: number; f: Form; a: number; hard: boolean }
export const FORMS: [Form, L][] = [['round', ['Yuvarlak', 'Round']], ['oval', ['Oval', 'Oval']], ['square', ['Kare', 'Square']], ['strip', ['Uzun şerit', 'Long strip']], ['tri', ['Üçgen', 'Triangle']], ['diamond', ['Baklava', 'Diamond']], ['hex', ['Altıgen', 'Hexagon']], ['star', ['Yıldız', 'Star']]]
const D = Math.PI / 180, S = Math.sqrt(.5)
/** corners of the forms with corners, inside a circle of 1 */
const P: Partial<Record<Form, [number, number][]>> = {
  square: [[-S, -S], [S, -S], [S, S], [-S, S]], strip: [[-.97, -.24], [.97, -.24], [.97, .24], [-.97, .24]], tri: [90, 210, 330].map(a => [Math.cos(a * D), Math.sin(a * D)] as [number, number]), diamond: [[0, -1], [.6, 0], [0, 1], [-.6, 0]],
  hex: [0, 60, 120, 180, 240, 300].map(a => [Math.cos(a * D), Math.sin(a * D)] as [number, number]), star: Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .45 : 1, a = (90 + i * 36) * D; return [Math.cos(a) * r, Math.sin(a) * r] as [number, number] })
}
/** how far from the middle (0) to the edge (1) this place is; more than 1 is outside */
export function brushAt(b: Pick<Brush, 'r' | 'f' | 'a'>, dx: number, dy: number): number {
  if (b.f === 'round') return Math.hypot(dx, dy) / b.r
  const c = Math.cos(b.a * D), s = Math.sin(b.a * D), x = (dx * c + dy * s) / b.r, y = (dy * c - dx * s) / b.r; if (b.f === 'oval') return Math.hypot(x, y / .55)
  const Q = P[b.f]!; if (!x && !y) return 0
  // the side the ray from the middle goes through
  for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], u = p[0] * y - p[1] * x, v = q[0] * y - q[1] * x; if (u < -1e-9 || v > 1e-9) continue; const e = [q[0] - p[0], q[1] - p[1]], k = p[0] * e[1] - p[1] * e[0]; const d = (x * e[1] - y * e[0]) / k; if (d >= 0) return d }
  return 2
}
/** what the brush does at this place, 0 to 1 */
export const pull = (d: number, hard: boolean) => d >= 1 ? 0 : hard ? Math.min(1, (1 - d) * 5) : (1 - d * d) ** 2
/** its outline around 0,0 */
export function brushLine(b: Pick<Brush, 'r' | 'f' | 'a'>, n = 64): [number, number][] {
  const Q = P[b.f], c = Math.cos(b.a * D), s = Math.sin(b.a * D), turn = (x: number, y: number): [number, number] => [(x * c - y * s) * b.r, (x * s + y * c) * b.r]
  if (!Q) return Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI * 2; return turn(Math.cos(a), Math.sin(a) * (b.f === 'oval' ? .55 : 1)) })
  const k = Math.max(1, Math.round(n / Q.length)); return [...Q.flatMap((p, i) => { const q = Q[(i + 1) % Q.length]; return Array.from({ length: k }, (_, j) => turn(p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k)) }), turn(...Q[0])]
}
