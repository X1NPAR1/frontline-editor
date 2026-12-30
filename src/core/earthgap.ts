/** A wall with earth behind it that is broken: the earth lies open there too. Beside the opening it goes down gently,
 *  and behind it there is a level way out or a slope up to the top. */
import { worldPos } from './world.ts'
import type { Ground } from './world.ts'
import type { Obj } from './schema.ts'

export interface Gap { x: number; y: number; c: number; s: number; /** half of the opening */ half: number; /** how far beside it the earth takes to rise again */ run: number; /** a slope up to the top, or null: level right through */ ramp: boolean; /** foot of the hole, a height in the world */ foot: number; host: string }
/** Broken places that open the earth behind them */
export function gapsOf(objs: Obj[], g: Ground): Gap[] {
  return objs.filter(o => o.t === 'brk' && !o.hidden && o.d.pre && o.d.soil && !o.d.pitch && (o.d.pts?.length ?? 0) > 2).map(o => {
    const P = o.d.pts as number[][], y0 = Math.min(...P.map(q => q[0])), y1 = Math.max(...P.map(q => q[0])), z0 = Math.min(...P.map(q => q[1])), a = o.yaw * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), m = (y0 + y1) / 2
    return { x: o.p[0] - s * m, y: o.p[1] + c * m, c, s, half: (y1 - y0) / 2 + Math.max(0, +(o.d.soilw ?? 12)), run: Math.max(16, +(o.d.soilrun ?? 120)), ramp: o.d.soilend === 'ramp', foot: worldPos(g, o)[2] + z0, host: o.d.host ?? '' }
  })
}
/** the foot of the slopes around the opening: the net of the earth gets its points there, so that it meets the land in a clean line */
export function gapLines(L: Gap[], far: number): [[number, number], [number, number]][] {
  return L.flatMap(q => { const at = (u: number, v: number): [number, number] => [q.x - q.s * u + q.c * v, q.y + q.c * u + q.s * v]
    return [[at(-q.half, -far), at(-q.half, far)], [at(q.half, -far), at(q.half, far)], ...(q.ramp ? [-22, -20, 20, 22].map(v => [at(-q.half, v), at(q.half, v)]) : [])] as [[number, number], [number, number]][] })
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
