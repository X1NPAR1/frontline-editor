/** Chases: when one starts, where the chaser drives, and the way it makes for itself out of the way of the vehicle it is after. */
import type { L, Obj, Project } from './schema.ts'
type XY = [number, number]
export const CPOS: [string, L][] = [['', ['Arkasında', 'Behind it']], ['left', ['Sol yanında', 'On its left']], ['right', ['Sağ yanında', 'On its right']]]
export const CSTART: [string, L][] = [['', ['En baştan', 'From the start']], ['zone', ['Oyuncu bir bölgeye girince', 'When the player enters a zone']], ['event', ['Bir olay başlatsın', 'An event starts it']]]
export const STEER: [string, L][] = [['', ['Olmasın', 'None']], ['left', ['Sert sola', 'Hard left']], ['right', ['Sert sağa', 'Hard right']], ['lr', ['Sola sağa savrulsun', 'Swerve left and right']]]
export const chases = (o: Obj): boolean => o.t === 'vehicle' && !!o.d.lead && !!o.d.chase
/** the way a vehicle takes; where it forks the likeliest branch. A way that closes stops where it started */
export function wayOf(id: string | undefined, by: Map<string, Obj>): Obj[] {
  const out: Obj[] = [], seen = new Set<string>(); let o = id ? by.get(id) : undefined
  while (o && o.t === 'vwp' && !seen.has(o.id)) { seen.add(o.id); out.push(o); const l = [...((o.d.links ?? []) as { to: string; w?: number }[])].sort((a, b) => (b.w ?? 1) - (a.w ?? 1)).find(q => by.has(q.to)); o = l ? by.get(l.to) : undefined }
  return out
}
const dir = (a: number[], b: number[]): XY => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
/** the same way, moved to one side: plus is left */
export function beside(P: number[][], off: number): XY[] {
  return P.map((p, i) => { const u = i ? dir(P[i - 1], p) : dir(p, P[1] ?? p), v = i < P.length - 1 ? dir(p, P[i + 1]) : u; let x = u[0] + v[0], y = u[1] + v[1]; const l = Math.hypot(x, y); if (l < .1) { x = u[0]; y = u[1] } else { x /= l; y /= l } const k = Math.min(1.6, 1 / Math.max(.5, u[0] * x + u[1] * y)); return [p[0] - y * off * k, p[1] + x * off * k] })
}
/** a chaser without a way of its own follows the one it is after, from the place where it stands */
export function chaseWay(o: Obj, by: Map<string, Obj>): Obj[] {
  const lead = by.get(o.d.lead), W = wayOf(lead?.d.route, by); if (!chases(o) || by.has(o.d.route) || W.length < 2) return []
  // the first point that still lies ahead: behind the way he joins it at its start
  let at = 0, best = 1e18; for (let i = 0; i + 1 < W.length; i++) { const a = W[i].p, b = W[i + 1].p, dx = b[0] - a[0], dy = b[1] - a[1], t = ((o.p[0] - a[0]) * dx + (o.p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), c = Math.max(0, Math.min(1, t)), d = Math.hypot(a[0] + dx * c - o.p[0], a[1] + dy * c - o.p[1]); if (d < best - 1) { best = d; at = t <= 0 && !i ? 0 : i + 1 } }
  const off = o.d.cpos === 'left' ? o.d.cside ?? 170 : o.d.cpos === 'right' ? -(o.d.cside ?? 170) : 0, S = beside(W.map(q => q.p), off), id = (i: number) => `${o.id}_y${i}`
  // a point right at the bumper would make him turn on the spot
  const far = (q: XY) => Math.hypot(q[0] - o.p[0], q[1] - o.p[1]) > 150; let R = W.map((q, i) => ({ q, p: S[i] })).slice(at); while (R.length > 1 && !far(R[0].p)) R = R.slice(1)
  return [{ ...W[0], id: id(0), name: '', p: [...o.p] as Obj['p'], d: { ...W[0].d, speed: 0, steer: '', acts: [], links: [{ to: id(1), w: 1 }] } }, ...R.map(({ q, p }, i) => ({ ...q, id: id(i + 1), name: '', p: [p[0], p[1], q.p[2]] as Obj['p'], d: { ...q.d, speed: 0, acts: [], links: i < R.length - 1 ? [{ to: id(i + 2), w: 1 }] : [] } }))]
}
/** the vehicle the player rides in, if there is just one way to read that */
export const ridden = (p: Project): Obj | undefined => { const V = p.objs.filter(o => o.t === 'vehicle' && !o.hidden && o.d.route); return V.find(o => o.d.enter) }
/** vehicles that an event sets on another one: without a way of their own they wait and get one */
export function hunts(p: Project): Map<string, Obj> {
  const R = new Map<string, Obj>(), walk = (v: any) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object' && !v.off) { if (v.t === 'vchase' && v.a) one(v.a); Object.values(v).forEach(walk) } }
  const one = (a: any) => { const lead = a.t || ridden(p)?.id; if (!lead || !a.v) return; for (const o of p.objs) if (o.t === 'vehicle' && o.id !== lead && !R.has(o.id) && !o.d.route && !o.d.lead && (o.id === a.v || a.v[0] === '#' && String(o.d.group ?? '').split(',').some(q => q.trim() === a.v.slice(1)))) R.set(o.id, { ...o, d: { ...o.d, lead, chase: true, cpos: a.pos ?? '', cstart: 'event' } }) }
  p.events.forEach(e => e.enabled !== false && walk(e.acts)); p.objs.forEach(o => !o.hidden && walk(o.d.acts)); return R
}
