/** Gateways in walls: two pillars and a pointed top, with an iron double gate as in Dawnville or left open. The wall makes room by itself. */
import { LINEMAT, linePts, slab } from './world.ts'
import { box, prism, type Brush, type Sides, type V3 } from './mapfile.ts'
import { LINES } from './schema.ts'
import type { Obj } from './schema.ts'
import { hang, type Door } from './house.ts'
type XY = [number, number]
export const IRON = 'normandy/transparents/metal_masked@fence_rusty', PILLAR = 24, /** of a fence */ POST = 8
/** half of the wall that is taken out for it */
export const gateHalf = (o: Obj) => (o.d.w ?? 224) / 2 + (o.d.slim ? POST : bare(o) ? 2 : PILLAR)
/** only the two leaves: no pillars, nothing above */
const bare = (o: Obj) => o.d.crown === 'none'
/** how a gate comes to a place somebody pointed at: a lone gate in a high wall is as high as the wall */
export const gateFor = (d: any, wall?: Obj): any => d.crown === 'none' && wall && !d.h && (wall.d.h ?? 0) >= 96 ? { ...d, h: Math.min(320, wall.d.h) } : d
export interface OnWall { wall: Obj; p: XY; yaw: number; d: number }
/** the nearest place on a wall that can carry a gateway */
export function wallNear(objs: Obj[], x: number, y: number, far = 90): OnWall | null {
  let best: OnWall | null = null
  for (const o of objs) {
    if (o.t !== 'wall' || o.hidden || LINES[o.d.line]?.group !== 'wall') continue; const P = ring(o)
    for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], u = b[0] - a[0], v = b[1] - a[1], l = u * u + v * v; if (l < 1) continue; const t = Math.max(0, Math.min(1, ((x - a[0]) * u + (y - a[1]) * v) / l)), p: XY = [a[0] + u * t, a[1] + v * t], d = Math.hypot(p[0] - x, p[1] - y); if (d < far && (!best || d < best.d)) best = { wall: o, p, d, yaw: ((Math.atan2(v, u) * 180 / Math.PI - 90) % 360 + 360) % 360 } }
  }
  return best
}
/** the gateway put into the wall it was dropped on */
export function onto(o: Obj, w: OnWall): Obj { const turned = Math.abs(((o.yaw - w.yaw + 540) % 360) - 180) > 90, r = (v: number) => Math.round(v * 100) / 100; return { ...o, p: [r(w.p[0]), r(w.p[1]), w.wall.p[2]], yaw: r((w.yaw + (turned ? 180 : 0)) % 360), d: { ...o.d, host: w.wall.id, ...(LINES[w.wall.d.line].net ? { slim: true } : o.d.slim ? { slim: undefined } : {}) } } }
export const settle = (o: Obj, objs: Obj[]): Obj => { const w = wallNear(objs, o.p[0], o.p[1]); return w ? onto(o, w) : o.d.host ? { ...o, d: { ...o.d, host: '' } } : o }
const ring = (o: Obj): XY[] => { const P = linePts(o); return o.d.closed && P.length > 2 ? [...P, P[0]] : P }
/** the pieces of a wall between its gateways. Without one the wall itself */
export function wallParts(o: Obj, objs: Obj[]): Obj[] {
  if (o.t !== 'wall' || LINES[o.d.line]?.group !== 'wall') return [o]
  const G = objs.filter(q => q.t === 'gate' && !q.hidden); if (!G.length) return [o]
  const P = ring(o), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = L.at(-1)!, cuts: [number, number][] = []
  for (const q of G) {
    const w = wallNear([o], q.p[0], q.p[1], 40); if (!w) continue; const a = Math.abs(((q.yaw - w.yaw + 540) % 180) - 0), off = Math.min(a, 180 - a); if (off > 35) continue
    // where the two ends of the gateway leave the wall
    const h = gateHalf(q) - 2; let at = 0, bd = 1e9; for (let i = 0; i + 1 < P.length; i++) { const l = L[i + 1] - L[i]; if (l < .01) continue; const t = Math.max(0, Math.min(1, ((q.p[0] - P[i][0]) * (P[i + 1][0] - P[i][0]) + (q.p[1] - P[i][1]) * (P[i + 1][1] - P[i][1])) / l / l)), d = Math.hypot(P[i][0] + (P[i + 1][0] - P[i][0]) * t - q.p[0], P[i][1] + (P[i + 1][1] - P[i][1]) * t - q.p[1]); if (d < bd) { bd = d; at = L[i] + l * t } }
    cuts.push([at - h, at + h]); if (o.d.closed) { if (at - h < 0) cuts.push([len + at - h, len]); if (at + h > len) cuts.push([0, at + h - len]) }
  }
  if (!cuts.length) return [o]; cuts.sort((a, b) => a[0] - b[0]); const keep: [number, number][] = []; let s = 0; for (const [a, b] of cuts) { if (a > s + 4) keep.push([s, Math.min(a, len)]); s = Math.max(s, b) } if (s < len - 4) keep.push([s, len])
  const pt = (v: number): XY => { let i = 0; while (i < L.length - 2 && L[i + 1] < v) i++; const k = (v - L[i]) / (L[i + 1] - L[i] || 1); return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k] }
  // a closed wall runs on over its first point
  let Q = keep.map(([a, b]) => [pt(a), ...P.filter((_, i) => L[i] > a + 1 && L[i] < b - 1), pt(b)]); if (o.d.closed && keep.length > 1 && keep[0][0] === 0 && keep.at(-1)![1] === len) Q = [[...Q.at(-1)!, ...Q[0].slice(1)], ...Q.slice(1, -1)]
  // beside a lone gate the wall simply ends: its corner stone would stand in the leaf
  const N = G.filter(bare), ends = (q: XY[]) => [q[0], q.at(-1)!].flatMap((v, i) => N.some(g => Math.abs(Math.hypot(v[0] - g.p[0], v[1] - g.p[1]) - gateHalf(g)) < 24) ? [i ? q.length - 1 : 0] : [])
  return Q.map(q => ({ ...o, p: [0, 0, o.p[2]] as Obj['p'], yaw: 0, d: { ...o.d, closed: false, shape: '', bend: 0, joined: (o.d.bend ?? 0) > 0, ...(N.length ? { plain: ends(q) } : {}), pts: q.map(v => [v[0], v[1]]) } }))
}
/** all things of a map with every wall opened where a gateway stands in it */
export const openWalls = (L: Obj[]): Obj[] => L.some(o => o.t === 'gate') ? L.flatMap(o => wallParts(o, L)) : L
export interface GateLook { side: string; top: string; w: number; h: number; scale: number }
/** it looks like the wall it stands in */
export function gateLook(o: Obj, objs: Obj[]): GateLook {
  const w = wallNear(objs, o.p[0], o.p[1], 60)?.wall, ok = w && (['stone', 'brick', 'concrete'].includes(w.d.line) || LINES[w.d.line].net || LINES[w.d.line].made) ? w : null, net = !!ok && !!(LINES[ok.d.line].net || LINES[ok.d.line].made), m = LINEMAT[ok?.d.line ?? 'concrete']
  if (net) return { side: o.d.tex || ok!.d.top || m.top, top: o.d.top || o.d.tex || ok!.d.top || m.top, w: 0, h: w!.d.h ?? 0, scale: .25 }
  return { side: o.d.tex || ok?.d.tex || m.side, top: o.d.top || ok?.d.top || ok?.d.tex || o.d.tex || m.top, w: ok ? LINES[ok.d.line].w : 16, h: w ? w.d.h ?? 0 : 0, scale: m.scale }
}
/** in its own space the wall runs along y and x points through it */
export function gateParts(o: Obj, look: GateLook): { prims: Brush[]; doors: Door[] } {
  const W = (o.d.w ?? 224) / 2, S = W + (o.d.slim ? POST : PILLAR), H = o.d.h ?? 152, t = look.w / 2 + 5, roof = o.d.slim ? 'open' : String(o.d.crown ?? 'gable'), out: Brush[] = [], m: Sides = { side: look.side, top: look.top, bottom: look.side }
  const base = roof === 'open' ? H + 4 : Math.max(H + 18, look.h + 2)
  if (!bare(o)) for (const s of [-1, 1]) out.push(box(-t, s < 0 ? -S : W, -40, t, s < 0 ? -W : S, base, m, look.scale))
  if (o.d.slim || bare(o)) { /* the posts of a fence carry nothing */ } else if (roof === 'open') for (const s of [-1, 1]) { const a = s < 0 ? -S - 3 : W - 3, b = s < 0 ? -W + 3 : S + 3, c = (a + b) / 2; out.push(box(-t - 3, a, base, t + 3, b, base + 5, look.top, look.scale)); out.push(prism([[t, a + 3], [t, c], [-t, c], [-t, a + 3]], base + 4, [base + 5, base + 18, base + 18, base + 5], look.top, look.scale), prism([[t, c], [t, b - 3], [-t, b - 3], [-t, c]], base + 4, [base + 18, base + 5, base + 5, base + 18], look.top, look.scale)) }
  else {
    out.push(box(-t, -W, H, t, W, base, m, look.scale))
    const R = roof === 'gable' ? Math.max(12, o.d.rise ?? Math.round(S * .36)) : 0, e = S + 6, q = (a: number, b: number, k: number): XY[] => [[k, a], [k, b], [-k, b], [-k, a]]
    if (R) { out.push(prism(q(-S, 0, t - 1), base - .5, [base + .5, base + R, base + R, base + .5], { side: look.side, top: 'common/caulk' }, look.scale), prism(q(0, S, t - 1), base - .5, [base + R, base + .5, base + .5, base + R], { side: look.side, top: 'common/caulk' }, look.scale)); const low = base + .5 - (R - .5) / S * 6; out.push(slab(q(-e, 0, t + 4), [low, base + R, base + R, low], 6, look.top), slab(q(0, e, t + 4), [base + R, low, low, base + R], 6, look.top)) }
    else out.push(box(-t - 4, -e, base, t + 4, e, base + 6, look.top, look.scale))
  }
  const doors: Door[] = [], kind = o.d.dkind ?? 'open'
  if (kind !== 'none') for (const e of [-1, 1]) {
    const a = e < 0 ? -W + 1 : .5, b = e < 0 ? -.5 : W - 1, top = H - 2, h: V3 = [0, e < 0 ? -W + 1 : W - 1, 50], l = leafOf(o.d.gtype ?? 'iron', o.d.look, a, b, top); for (const q of l) if (q.fit) hang(q, (o.d.gtype ?? 'iron') === 'iron' ? [0, -h[1], 50] : h) // in Dawnville the high side with the rings is where the leaves meet
    doors.push({ key: '0' + (e < 0 ? 'l' : 'r'), prims: l, hinge: h, mid: [0, (a + b) / 2, 0], leaf: e < 0 ? 90 : 270, kind, size: [[-14, a, 0], [14, b, top]] })
  }
  return { prims: out, doors }
}
const NODRAW = 'common/nodraw', PLANK = 'russia/walls/wood@shackwall1wtorn', PIPE = 'industrial/metal@blackpipe'
/** one leaf between a and b, built like that of the game */
function leafOf(kind: string, look: string, a: number, b: number, top: number): Brush[] {
  const w = b - a, sheet = (tex: string, z0: number, z1: number, d: number, y0 = a, y1 = b, sc = .25) => box(-d, y0, z0, d, y1, z1, { side: tex, ends: [NODRAW, tex, NODRAW, tex], top: NODRAW, bottom: NODRAW }, sc), fit = (q: Brush, u: number, v: number) => { q.fit = [u, v]; return q }
  if (kind === 'camp' || kind === 'mesh') {
    const camp = kind === 'camp', m = look || (camp ? PLANK : PIPE), p = camp ? 4 : 2.5, d = camp ? 2 : 1.25, wire = top > 150 && camp ? 32 : camp ? 22 : 0, z1 = top - wire, bar = (z: number, k = d) => box(-k, a + p, z, k, b - p, z + p, m), out = [box(-d, a, 2, d, a + p, top, m), box(-d, b - p, 2, d, b, top, m), bar(6), bar(z1 - p)]
    if (camp) out.push(bar(6 + (z1 - 6) * .36, 1), bar(6 + (z1 - 6) * .62, 1)); else { const lo = 6 + p, hi = z1 - p, q: XY[] = [[1, a + p], [1, b - p], [-1, b - p], [-1, a + p]]; out.push(slab(q, a + b < 0 ? [lo + p * 1.4, hi, hi, lo + p * 1.4] : [hi, lo + p * 1.4, lo + p * 1.4, hi], p * 1.4, m)) }
    out.push(sheet(camp ? 'training/metal_masked@hogwiredark' : 'training/metal_masked@hogwirelight', 6 + p, z1 - p, .4, a + p, b - p, .125)); if (wire) out.push(sheet('industrial/metal_fence_nonsolid@barbed4point', z1, top, .4, a + p, b - p, .055)); return out
  }
  const tex = look || (kind === 'spear' ? 'austria/transparents/metal_masked@ironfence1' : kind === 'wood' ? 'normandy/transparents/wood_masked@fence2' : IRON), n = kind === 'spear' ? Math.max(1, Math.round(w / (top / 2))) : 1
  const q = fit(sheet(tex, 2, top, 1), w / n, top - 2); if (n === 1) for (const f of q.faces) f.crop = [.004, .996, .004, 1] // the far edge of a picture would shine through at the near one
  return [q]
}
