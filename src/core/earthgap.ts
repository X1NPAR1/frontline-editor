/** A wall with earth behind it that is broken: the earth lies open there too. Beside the opening it goes down gently,
 *  and behind it there is a level way out or a slope up to the top. */
import { worldPos } from './world.ts'
import type { Ground } from './world.ts'
import type { Obj } from './schema.ts'

export interface Gap { x: number; y: number; c: number; s: number; /** half of the opening */ half: number; /** how far beside it the earth takes to rise again */ run: number; /** a slope up to the top, or null: level right through */ ramp: boolean; /** foot of the hole, a height in the world */ foot: number; host: string; /** what holds its sides, '' and 'bare': a gentle bank */ side: string; /** what lies on the way */ path: string }
export const heldSide = (s?: string) => !!s && s !== 'bare'
/** Broken places that open the earth behind them */
export function gapsOf(objs: Obj[], g: Ground): Gap[] {
  return objs.filter(o => o.t === 'brk' && !o.hidden && o.d.pre && o.d.soil && !o.d.pitch && (o.d.pts?.length ?? 0) > 2).map(o => {
    const P = o.d.pts as number[][], y0 = Math.min(...P.map(q => q[0])), y1 = Math.max(...P.map(q => q[0])), z0 = Math.min(...P.map(q => q[1])), a = o.yaw * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), m = (y0 + y1) / 2
    return { x: o.p[0] - s * m, y: o.p[1] + c * m, c, s, half: (y1 - y0) / 2 + Math.max(0, +(o.d.soilw ?? 12)), run: heldSide(o.d.soilside) ? 10 : Math.max(16, +(o.d.soilrun ?? 120)), ramp: o.d.soilend === 'ramp', foot: worldPos(g, o)[2] + z0, host: o.d.host ?? '', side: o.d.soilside ?? '', path: o.d.soilpath ?? '' }
  })
}
/** on which side of its wall the earth of an opening lies (1: ahead of the broken place, -1: behind it) and how far it goes */
export function gapReach(q: Gap, g: { bare(x: number, y: number): number }, low: (x: number, y: number) => number): { k: 1 | -1; end: number } {
  const up = (u: number, v: number) => { const x = q.x - q.s * u + q.c * v, y = q.y + q.c * u + q.s * v; return g.bare(x, y) - low(x, y) }
  const far = (k: number) => { let e = 0; for (let v = 8; v <= 1400; v += 16) if ([-1, 1].some(n => up(n * (q.half + q.run + 6), k * v) > 3)) e = v; else if (v - e > 120) break; return e }, a = far(1), b = far(-1); return { k: a >= b ? 1 : -1, end: Math.max(a, b) }
}
/** the foot of the slopes around the opening: the net of the earth gets its points there, so that it meets the land in a clean line */
export function gapLines(L: Gap[], far: number): [[number, number], [number, number]][] {
  return L.flatMap(q => { const at = (u: number, v: number): [number, number] => [q.x - q.s * u + q.c * v, q.y + q.c * u + q.s * v]
    return [[at(-q.half, -far), at(-q.half, far)], [at(q.half, -far), at(q.half, far)], ...(heldSide(q.side) ? [-1, 1].map(k => [at(k * (q.half + q.run), -far), at(k * (q.half + q.run), far)]) : []), ...(q.ramp ? [-22, -20, 20, 22].map(v => [at(-q.half, v), at(q.half, v)]) : [])] as [[number, number], [number, number]][] })
}
/** how far the edge of the earth dips below the land: little at the foot of a slope in an opening, where one looks right at it */
export const dip = (L: Gap[], x: number, y: number) => L.some(q => { const dx = x - q.x, dy = y - q.y; return q.ramp && Math.abs(dy * q.c - dx * q.s) < q.half + q.run && Math.abs(dx * q.c + dy * q.s) < 60 }) ? .4 : 3
const smooth = (t: number) => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q) }
/** Brings the height of the earth down where something is open. `low` is the land without that earth */
export function gapFn(L: Gap[], low: (x: number, y: number) => number): (x: number, y: number, t: number) => number {
  if (!L.length) return (_x, _y, t) => t
  return (x, y, t) => {
    const l = low(x, y); if (!(t > l)) return t; const all = t - l; let up = all
    for (const q of L) {
      const dx = x - q.x, dy = y - q.y, u = Math.abs(dy * q.c - dx * q.s), v = Math.abs(dx * q.c + dy * q.s), side = smooth((u - q.half) / q.run), back = q.ramp ? Math.max(0, Math.min(1, (v - 20) / (all * 2))) : 0
      // a hole that begins above the ground: the earth stays as high as its lower edge
      const f = q.foot - l < 20 ? 0 : Math.min(all, q.foot - l - 3); up = Math.min(up, f + (all - f) * (1 - (1 - side) * (1 - back)))
    }
    return l + up
  }
}
