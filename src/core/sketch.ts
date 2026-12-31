/** A mission told in a few lines for the start screen: what is in it, and where the houses, roads, woods and water lie. Small enough to read twenty of them at once. */
import type { Project } from './schema.ts'
type P2 = [number, number]
export interface Sketch { n: { house: number; men: number; car: number; ev: number }; base?: string; box: [number, number, number, number]; houses: [number, number, number, number, number][]; roads: { p: P2[]; w: number }[]; water: { p: P2[]; w: number }[]; walls: P2[][]; woods: [number, number, number, number][]; start?: P2 }
const r = Math.round
export function sketch(p: Project): Sketch {
  const L = (p.objs ?? []).filter(o => !o.hidden && Array.isArray(o.p)), H = L.filter(o => o.t === 'house' || o.t === 'building'), pts = (o: typeof L[0]) => ((o.d.pts ?? []) as P2[]).map(q => [r(o.p[0] + q[0]), r(o.p[1] + q[1])] as P2)
  const line = (t: string, w: number) => L.filter(o => o.t === t && o.d.pts?.length > 1).slice(0, 60).map(o => ({ p: pts(o), w: r(Math.max(60, +o.d.w || w)) }))
  const S: Sketch = { n: { house: H.length, men: L.reduce((n, o) => n + (o.t === 'soldier' ? Math.max(1, +o.d.count || 1) : 0), 0), car: L.filter(o => o.t === 'vehicle').length, ev: (p.events ?? []).length }, ...(p.base ? { base: p.base } : {}), box: [0, 0, 0, 0], houses: H.slice(0, 200).map(o => [r(o.p[0]), r(o.p[1]), r(+o.d.w || 420), r(+o.d.l || 340), r(o.yaw)]), roads: line('road', 220), water: line('river', 300), walls: L.filter(o => o.t === 'wall' && o.d.pts?.length > 1).slice(0, 120).map(pts), woods: L.filter(o => o.t === 'plants').slice(0, 80).map(o => [r(o.p[0]), r(o.p[1]), r(+o.d.w || 300), r(+o.d.l || 300)]) }
  const s = L.find(o => o.t === 'player'); if (s) S.start = [r(s.p[0]), r(s.p[1])]
  // the picture shows where things stand, not the empty ground around them
  const at = [...S.houses.map(h => [h[0], h[1]]), ...(S.start ? [S.start] : []), ...(H.length ? [] : L.map(o => [r(o.p[0]), r(o.p[1])]))], X = at.map(q => q[0]), Y = at.map(q => q[1]), m = 700
  S.box = at.length ? [Math.min(...X) - m, Math.min(...Y) - m, Math.max(...X) + m, Math.max(...Y) + m] : [-2000, -2000, 2000, 2000]
  return S
}
/** as a drawing, wide enough for a card */
export function sketchSvg(S: Sketch): string {
  let [x0, y0, x1, y1] = S.box; const W = x1 - x0, H = y1 - y0, k = 16 / 9; if (W / H < k) { const a = (H * k - W) / 2; x0 -= a; x1 += a } else { const a = (W / k - H) / 2; y0 -= a; y1 += a }
  const d = (p: P2[]) => p.map((q, i) => (i ? 'L' : 'M') + q[0] + ' ' + -q[1]).join(''), g = 512, out: string[] = [], u = (x1 - x0) / 640; let net = ''
  for (let x = Math.ceil(x0 / g) * g; x < x1; x += g) net += `M${x} ${-y1}V${-y0}`; for (let y = Math.ceil(y0 / g) * g; y < y1; y += g) net += `M${x0} ${-y}H${x1}`
  out.push(`<rect x="${x0}" y="${-y1}" width="${x1 - x0}" height="${y1 - y0}" fill="#23261f"/><path d="${net}" stroke="#2d3128" stroke-width="${u}"/>`)
  for (const w of S.woods) out.push(`<ellipse cx="${w[0]}" cy="${-w[1]}" rx="${w[2] / 2}" ry="${w[3] / 2}" fill="#30382a"/>`)
  for (const [L, c] of [[S.water, '#3c5661'], [S.roads, '#4b4538']] as const) for (const q of L) out.push(`<path d="${d(q.p)}" stroke="${c}" stroke-width="${q.w}" fill="none"/>`)
  for (const q of S.walls) out.push(`<path d="${d(q)}" stroke="#6b6656" stroke-width="${3 * u}" fill="none"/>`)
  for (const h of S.houses) out.push(`<rect x="${-h[2] / 2}" y="${-h[3] / 2}" width="${h[2]}" height="${h[3]}" transform="translate(${h[0]} ${-h[1]}) rotate(${-h[4]})" fill="#c9c3b1"/>`)
  if (S.start) out.push(`<circle cx="${S.start[0]}" cy="${-S.start[1]}" r="${9 * u}" fill="#e3c94f"/>`)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${r(x0)} ${r(-y1)} ${r(x1 - x0)} ${r(y1 - y0)}" preserveAspectRatio="xMidYMid slice" stroke-linejoin="round">${out.join('')}</svg>`
}
