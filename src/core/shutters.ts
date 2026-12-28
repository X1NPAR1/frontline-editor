/** Shutters that turn on hinges: closed at first, opened outwards with F or by the scenario. A window behind closed ones is no cover. */
import { newObj } from './defaults.ts'
import { bayOf, buildHouse } from './house.ts'
import { Xf } from './mapfile.ts'
import type { Brush, V3 } from './mapfile.ts'
import type { Obj, Project } from './schema.ts'
import type { Solid } from './swing.ts'
import { hitAt } from './swing.ts'
import { putWin, winOf } from './windows.ts'
import type { WinSpot } from './windows.ts'

export const FLAT = 172, HALF = 100
/** has this window shutters that are shut. The closed bay of a house has its own, without any setting */
export function shutNow(o: Obj, key: string): boolean {
  if (o.t === 'window') return o.d.shut === 'closed'
  const s = winOf(o, key).shut; if (s) return s === 'closed'; const m = o.t === 'house' && key.match(/^(a?)(\d)-(\d+)-(\d+)$/); return !!m && bayOf(o, +m[2], +m[3], +m[4], m[1]) === 5
}
/** what the scenario opens: windows or whole buildings */
export const uses = (p: Project) => { const R = new Set<string>(), walk = (v: any) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if ((v.t === 'shutter' || v.t === 'shutman') && v.a?.o && !v.off) R.add(String(v.a.o)); Object.values(v).forEach(walk) } }; walk(p.events); walk(p.objs.map(o => o.d)); return R }
/** the project for the game: the shutters the scenario opens can turn, also when the player may not open them */
export function readyShutters(p: Project, wins: (o: Obj) => WinSpot[]): Project {
  const U = uses(p), opens = JSON.stringify([p.events.map(e => e.acts), p.objs.map(o => [o.d.acts, o.d.bacts])])
  for (const u of U) {
    const [id, key] = u.split(':'), o = p.objs.find(q => q.id === id); if (!o || !['window', 'house', 'building'].includes(o.t)) continue
    const all = o.t === 'window' ? [''] : key ? [key] : (o.t === 'house' ? buildHouse(o).wins : wins(o)).filter(q => !q.door).map(q => q.key), shut = all.filter(k => shutNow(o, k))
    // no closed shutters at all: they get some. Only ever told to close, they stand open at first
    const move = shut.length || new RegExp(`"t":"shutman"[^}]*"o":"${u}"|"t":"shutter","a":\\{[^}]*"o":"${u}"(?![^}]*"on":false)`).test(opens) ? 'ev' : 'evo'
    for (const k of shut.length ? shut : all) { const now = o.t === 'window' ? o.d.move : winOf(o, k).move; if (!(shut.length && now)) p = putWin(p, id, k, { shut: 'closed', move }) }
  } return p
}
export interface Leaf2 { side: 'l' | 'r'; b: Brush; /** in the world */ hinge: V3; dir: number; len: number }
/** the two leaves in the world, with their hinges. `x` puts the building into the world */
export function leavesOf(q: WinSpot, L: Brush[], x: Xf, yaw: number): Leaf2[] {
  const X = new Xf(q.yaw - 90, q.p), face = q.hole ? 0 : .8
  return (['l', 'r'] as const).flatMap(side => { const b = L.find(v => v.shut === q.key + '/' + side); return b ? [{ side, b: b.moved(x), hinge: x.pt(X.pt([side === 'l' ? -q.w / 2 : q.w / 2, face + 1.8, q.h / 2])), dir: q.yaw - 90 + yaw + (side === 'l' ? 0 : 180), len: q.w / 2 }] : [] })
}
/** how far they may turn: flat against the wall, less when the next window is close */
export const wide = (q: WinSpot, all: WinSpot[]) => all.some(w => w !== q && w.key !== q.key && Math.abs(((w.yaw - q.yaw + 540) % 360) - 180) < 5 && Math.abs(w.p[2] - q.p[2]) < Math.max(w.h, q.h) && Math.hypot(w.p[0] - q.p[0], w.p[1] - q.p[1]) < q.w + w.w + 2) ? HALF : FLAT
/** degrees a leaf turns before it meets something */
export function sweep(S: Solid[], l: Leaf2, h: number, max: number): number {
  const s = l.side === 'l' ? 1 : -1, near = S.filter(q => [0, 1].every(k => q.lo[k] < l.hinge[k] + l.len && q.hi[k] > l.hinge[k] - l.len) && q.lo[2] < l.hinge[2] + h / 2 && q.hi[2] > l.hinge[2] - h / 2)
  for (let a = 20; a <= max; a += 8) { const f = (l.dir + s * a) * Math.PI / 180; for (let r = 5; r < l.len; r += 4) for (const z of [-.38, 0, .38]) if (hitAt(near, l.hinge[0] + Math.cos(f) * r, l.hinge[1] + Math.sin(f) * r, l.hinge[2] + z * h)) return a - 10 } return max
}
/** a machine gun on the sill of this window, looking out. `at`: puts the building into the world, `floor`: height of the ground there */
export function windowGun(p: Project, ref: string, w: WinSpot, at: Xf, yaw: number, floor: (x: number, y: number) => number): Obj {
  const r = w.yaw * Math.PI / 180, k = w.hole ? w.hole / 2 : 8, q = at.pt([w.p[0] - Math.cos(r) * k, w.p[1] - Math.sin(r) * k, w.p[2] + 1]), N = (v: number) => Math.round(v * 10) / 10
  return newObj(p, 'mg', [N(q[0]), N(q[1]), N(q[2] - floor(q[0], q[1]))], ((yaw + w.yaw) % 360 + 360) % 360, { gwhen: 'shut', swin: ref })
}
/** a place to hide that belongs to this window: behind it, looking out through it */
export const behind = (w: { mid: V3; yaw: number; house: boolean }, n: { o: V3; yaw: number; cls?: string }) => /cover|conceal/.test(n.cls ?? '') && !(w.house && /left|right/.test(n.cls!)) && Math.hypot(w.mid[0] - n.o[0], w.mid[1] - n.o[1]) < 52 && w.mid[2] > n.o[2] + 10 && w.mid[2] < n.o[2] + 110 && Math.abs(((n.yaw - w.yaw) % 360 + 540) % 360 - 180) < 50
