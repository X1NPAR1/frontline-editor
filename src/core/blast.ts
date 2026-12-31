/** What a shot or a blast leaves behind: a machine gun and its man gone, furniture gone, rubble, fire, and a small area in which people die. */
import { readHouse } from './house.ts'
import { prism } from './mapfile.ts'
import type { Brush, V3 } from './mapfile.ts'
import type { Act, Obj, Project } from './schema.ts'
import type { Placed } from './world.ts'
import { rng } from './world.ts'
export const BLASTKEYS = ['m', 'die', 'gone', 'rub', 'fire', 'kz', 'kall', 'kme', 'kmen'] as const
export const FIRES: Record<string, { fx: string; every: number; n: number }> = { small: { fx: 'fire/firesmall', every: .4, n: 1 }, mid: { fx: 'fire/firesmall', every: .4, n: 4 }, big: { fx: 'fire/fireheavysmoke', every: .3, n: 3 } }
const DEF: Record<string, any> = { m: '', die: 'gun', gone: [], rub: false, fire: 'none', kz: '', kall: false, kme: true, kmen: true }
/** a name for one set of results; the same settings share one */
export const blastKey = (a: Record<string, any>) => JSON.stringify([a.p ?? '', ...BLASTKEYS.map(k => a[k] ?? DEF[k])])
export const blastOf = (a: Record<string, any>) => ({ ...DEF, ...a }) as Record<string, any>
/** furniture of a house has no id of its own: it is known by its model and its place in the house */
export const junkKey = (o: Obj, m: Placed) => `${o.id}:j:${m.model}@${m.p.map(v => Math.round(v)).join(',')}`
export const isJunk = (k: string) => k.includes(':j:')
export const junkModel = (k: string) => k.split(':j:')[1]?.split('@')[0] ?? ''
export const junkOf = (o: Obj): { key: string; m: Placed }[] => o.t !== 'house' || o.d.noin ? [] : readHouse(o).props.map(m => ({ key: junkKey(o, m), m }))
/** the name of such a piece in the game */
export const junkName = (k: string) => { if (!isJunk(k)) return k; let h = 7; for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0; return `${k.split(':')[0]}_j${h.toString(36)}` }
/** every shot and blast of a mission that does more than explode */
export function blasts(p: Project): Record<string, any>[] { const R: Record<string, any>[] = [], walk = (v: any) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { const a = v as Act; if ((a.t === 'vshot' || a.t === 'ruin' || a.t === 'raid') && a.a && !a.off) R.push({ ...blastOf({}), ...(a.t === 'ruin' ? { rub: true, fire: 'small' } : a.t === 'raid' ? { rub: true } : {}), ...a.a }); Object.values(v).forEach(walk) } }; walk(p.events); walk(p.objs.map(o => [o.d.acts, o.d.bacts])); return R }
/** a low heap of broken wall around a point, with a few splintered beams */
export function heapAt(c: V3, sh: string, seed: number): Brush[] {
  const R = rng(seed), out: Brush[] = []
  for (let i = 0; i < 30; i++) { const far = Math.sqrt(R()) * 74, w = R() * Math.PI * 2, x = c[0] + Math.cos(w) * far, y = c[1] + Math.sin(w) * far, r = 5 + R() * 13, n = 4 + Math.floor(R() * 3), a0 = R() * 6, top = 4 + (1 - far / 90) * 20 * (.5 + R()); out.push(prism(Array.from({ length: n }, (_, j) => { const a = a0 + j / n * Math.PI * 2, q = r * (.75 + .25 * Math.cos(j * 2.3 + a0)); return [x + Math.cos(a) * q, y + Math.sin(a) * q] as [number, number] }), c[2] - 2, c[2] + top, sh)) }
  for (let i = 0; i < 4; i++) { const a = R() * Math.PI, l = 26 + R() * 26, x = c[0] + (R() - .5) * 70, y = c[1] + (R() - .5) * 70, dx = Math.cos(a), dy = Math.sin(a), z = c[2] + 6 + R() * 10; out.push(prism([[x - dx * l + dy * 3, y - dy * l - dx * 3], [x + dx * l + dy * 3, y + dy * l - dx * 3], [x + dx * l - dy * 3, y + dy * l + dx * 3], [x - dx * l - dy * 3, y - dy * l + dx * 3]], z, z + 5, 'normandy/floors/wood@barnboard1')) }
  return out
}
/** where the results are to be expected; the game looks for the floor there itself */
export const blastSpot = (gun: Obj | undefined, at: V3): V3 => { if (!gun) return at; const f = gun.yaw * Math.PI / 180; return [at[0] - Math.cos(f) * 50, at[1] - Math.sin(f) * 50, at[2]] }
/** a small area in which people die, put where the shot falls */
export function killArea(p: Project, target: string, gun: string): { o: Partial<Obj> & { p: V3; yaw: number }; d: Record<string, any> } | null {
  const t = p.objs.find(q => q.id === (gun || target)) ?? p.objs.find(q => q.id === target); if (!t) return null; const c = t.t === 'mg' ? blastSpot(t, t.p as V3) : t.p as V3, up = t.t === 'mg' ? 44 : t.t === 'brk' ? 84 : 0
  return { o: { p: [Math.round(c[0]), Math.round(c[1]), Math.max(0, Math.round(c[2] - up))], yaw: t.yaw }, d: { w: 160, l: 160, h: 110 } }
}
/** what stands in the deadly square and is destroyed with it: furniture, things and machine guns */
export function inSquare(p: Project, a: Record<string, any>, at: (o: Obj) => V3): { gone: string[]; guns: string[] } {
  const R = { gone: [] as string[], guns: [] as string[] }, z = a.kall && p.objs.find(o => o.id === a.kz); if (!z) return R
  const c = at(z), f = z.yaw * Math.PI / 180, inside = (v: V3) => { const x = v[0] - c[0], y = v[1] - c[1], h = v[2] - c[2]; return h > -40 && h < z.d.h && Math.abs(x * Math.cos(f) + y * Math.sin(f)) < z.d.w / 2 && Math.abs(y * Math.cos(f) - x * Math.sin(f)) < z.d.l / 2 }
  for (const o of p.objs) { if (o.hidden) continue; if (o.t === 'mg' && inside(at(o))) R.guns.push(o.id); else if ((o.t === 'prop' || o.t === 'block' && o.d.look !== 'hidden') && inside(at(o))) R.gone.push(o.id); else if (o.t === 'house') { const w = at(o), r = o.yaw * Math.PI / 180; for (const j of junkOf(o)) { const q = j.m.p; if (inside([w[0] + q[0] * Math.cos(r) - q[1] * Math.sin(r), w[1] + q[0] * Math.sin(r) + q[1] * Math.cos(r), w[2] + 6 + q[2]])) R.gone.push(j.key) } } }
  return R
}
