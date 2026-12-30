/** Radiant .map primitives. Faces: p1 p2 p3 with cross(p3-p1, p2-p1) pointing outward, shader, nine numbers. */
import type { V3 } from './xmodel.ts'
export type { V3 }
export type Face = { /** got its picture later, nothing was drawn here in the original map */ dressed?: boolean; /** the picture is turned left to right */ mir?: boolean; /** only the left (0) or the right (1) half of the picture */ half?: 0 | 1; /** only this part of the picture: left, right, top, bottom, each 0 to 1 */ crop?: [number, number, number, number]; p: [V3, V3, V3]; sh: string; t: number[] }
export type PVert = [number, number, number, number, number, number, number, number, number] // x y z u v r g b a
export const T0 = () => [0, 0, 0, .25, .25, 0, 0, 0, 0]
export const CAULK = 'common/caulk'
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const num = (v: number) => { const r = Math.round(v * 1e4) / 1e4; return String(r === 0 ? 0 : r) }

export function planeOf(p: [V3, V3, V3]): [V3, number] {
  const n = cross(sub(p[2], p[0]), sub(p[1], p[0])), l = Math.hypot(...n) || 1, m: V3 = [n[0] / l, n[1] / l, n[2] / l]
  return [m, dot(m, p[0])]
}
const BASE: [V3, V3, V3][] = [[[0, 0, 1], [1, 0, 0], [0, -1, 0]], [[0, 0, -1], [1, 0, 0], [0, -1, 0]], [[1, 0, 0], [0, 1, 0], [0, 0, -1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, -1]]]
const baseAxis = (n: V3) => { let b = 0, r = BASE[0]; for (const q of BASE) { const d = dot(n, q[0]); if (d > b + 1e-6) { b = d; r = q } } return r }
export function uvVectors(n: V3, t: number[]): [V3, V3, number, number] {
  const [, bu, bv] = baseAxis(n), a = t[2] * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), sv = bu.findIndex(x => x), tv = bv.findIndex(x => x), U: V3 = [0, 0, 0], V: V3 = [0, 0, 0], sx = t[3] || .25, sy = t[4] || .25
  U[sv] = c * bu[sv] / sx; U[tv] = s * bu[sv] / sx; V[sv] = -s * bv[tv] / sy; V[tv] = c * bv[tv] / sy
  return [U, V, t[0], t[1]]
}
export function uvParams(n: V3, d: number, U: V3, V: V3, ou: number, ov: number): number[] {
  const [bn, bu, bv] = baseAxis(n), fix = (A: V3, o: number): [V3, number] => { const k = -dot(A, bn) / dot(n, bn); return [[A[0] + k * n[0], A[1] + k * n[1], A[2] + k * n[2]], o - k * d] }
  const [A, a] = fix(U, ou), [B, b] = fix(V, ov), sv = bu.findIndex(x => x), tv = bv.findIndex(x => x)
  const r = Math.atan2(A[tv] / bu[sv], A[sv] / bu[sv]), la = Math.hypot(A[sv], A[tv]) || 1e-9; let lb = B[sv] * -Math.sin(r) * bv[tv] + B[tv] * Math.cos(r) * bv[tv]
  if (Math.abs(lb) < 1e-6) lb = 4
  const w = (v: number) => v - 1024 * Math.floor(v / 1024 + .5)
  return [w(a), w(b), ((r * 180 / Math.PI) % 360 + 360) % 360, 1 / la, 1 / lb]
}

/** rotate about z through the origin, then translate */
export class Xf {
  c: number; s: number; to: V3; yaw: number; /** tilt around the y axis; -90 turns x straight up */ tc: number; ts: number
  constructor(yaw = 0, to: V3 = [0, 0, 0], pitch = 0) {
    const q = ((yaw % 360) + 360) % 360, e: Record<number, [number, number]> = { 0: [1, 0], 90: [0, 1], 180: [-1, 0], 270: [0, -1] }
    ;[this.c, this.s] = e[q] ?? [Math.cos(q * Math.PI / 180), Math.sin(q * Math.PI / 180)]; this.to = to; this.yaw = q; const r = pitch * Math.PI / 180; this.tc = pitch === -90 ? 0 : Math.cos(r); this.ts = Math.sin(r)
  }
  vec(v: V3): V3 { if (this.ts) v = [this.tc * v[0] + this.ts * v[2], v[1], this.tc * v[2] - this.ts * v[0]]; return [this.c * v[0] - this.s * v[1], this.s * v[0] + this.c * v[1], v[2]] }
  pt(p: V3): V3 { const v = this.vec(p); return [v[0] + this.to[0], v[1] + this.to[1], v[2] + this.to[2]] }
}

export class Brush {
  faces: Face[]; detail = true
  /** width and height on which one whole picture is stretched */
  fit?: [number, number]
  /** a leaf of shutters on hinges: window and side */ shut?: string; /** a pane that breaks when it is shot: the window it is in */ smash?: string
  /** part of a raised floor: men walk over it */ deck?: boolean
  /** storey it belongs to, 99 is the roof */
  lvl?: number
  constructor(faces: Face[]) { this.faces = faces }
  planes() { return this.faces.map(f => planeOf(f.p)) }
  moved(x: Xf): Brush {
    const b = new Brush(this.faces.map(f => {
      const q = f.p.map(p => x.pt(p)) as [V3, V3, V3]
      if (/^(common|sky)\//.test(f.sh)) return { p: q, sh: f.sh, t: [...f.t] }
      const [n] = planeOf(f.p), [U, V, ou, ov] = uvVectors(n, f.t), U2 = x.vec(U), V2 = x.vec(V), [n2, d2] = planeOf(q)
      return { p: q, sh: f.sh, t: [...uvParams(n2, d2, U2, V2, dot(U, f.p[0]) + ou - dot(U2, q[0]), dot(V, f.p[0]) + ov - dot(V2, q[0])), ...f.t.slice(5)], ...(f.mir ? { mir: true } : {}), ...(f.half === undefined ? {} : { half: f.half }), ...(f.crop ? { crop: f.crop } : {}) }
    })); b.detail = this.detail; b.fit = this.fit; b.lvl = this.lvl; b.shut = this.shut; return b
  }
  /** made longer, wider or higher; pictures stretch with it */
  scaled(k: V3): Brush {
    const m = (v: V3): V3 => [v[0] * k[0], v[1] * k[1], v[2] * k[2]], b = new Brush(this.faces.map(f => {
      const q = f.p.map(m) as [V3, V3, V3]; if (/^(common|sky)\//.test(f.sh)) return { p: q, sh: f.sh, t: [...f.t] }
      const [n] = planeOf(f.p), [U, V, ou, ov] = uvVectors(n, f.t), [n2, d2] = planeOf(q), on = (A: V3): V3 => { const w: V3 = [A[0] / k[0], A[1] / k[1], A[2] / k[2]], h = dot(w, n2); return [w[0] - n2[0] * h, w[1] - n2[1] * h, w[2] - n2[2] * h] }, U2 = on(U), V2 = on(V)
      return { p: q, sh: f.sh, t: [...uvParams(n2, d2, U2, V2, dot(U, f.p[0]) + ou - dot(U2, q[0]), dot(V, f.p[0]) + ov - dot(V2, q[0])), ...f.t.slice(5)], ...(f.mir ? { mir: true } : {}), ...(f.half === undefined ? {} : { half: f.half }), ...(f.crop ? { crop: f.crop } : {}) }
    })); b.detail = this.detail; b.fit = this.fit; b.lvl = this.lvl; b.shut = this.shut; return b
  }
  verts(): V3[] { return cornersOf(this.planes()) }
  text(i: number) {
    const det = this.detail ? 134217728 : 0
    return `// brush ${i}\r\n{\r\n` + this.faces.map(f => f.p.map(p => `( ${num(p[0])} ${num(p[1])} ${num(p[2])} )`).join(' ') + ` ${f.sh} ` + f.t.map((v, k) => k === 5 ? String(det) : num(v)).join(' ')).join('\r\n') + '\r\n}\r\n'
  }
}
export class Patch {
  sh: string; rows: PVert[][]; res: number
  constructor(sh: string, rows: PVert[][], res = 8) { this.sh = sh; this.rows = rows; this.res = res }
  /** make the visible side point up */
  up() { const a = this.rows[0][0], b = this.rows[1][0], c = this.rows[0][1]; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) this.rows.reverse(); return this }
  moved(x: Xf) { return new Patch(this.sh, this.rows.map(r => r.map(v => [...x.pt([v[0], v[1], v[2]]), ...v.slice(3)] as PVert)), this.res) }
  scaled(k: V3) { return new Patch(this.sh, this.rows.map(r => r.map(v => [v[0] * k[0], v[1] * k[1], v[2] * k[2], ...v.slice(3)] as PVert)), this.res) }
  text(i: number) {
    return `// brush ${i}\r\n{\r\npatchTerrainDef3\r\n{\r\n${this.sh}\r\n( ${this.rows.length} ${this.rows[0].length} 0 0 0 0 ${this.res} )\r\n(\r\n` +
      this.rows.map(r => '( ' + r.map(v => '( ' + v.map(num).join(' ') + ' 0 )').join(' ') + ' )').join('\r\n') + '\r\n)\r\n}\r\n}\r\n'
  }
}
export type Prim = Brush | Patch
export interface Ent { k: Record<string, string>; prims: Prim[] }
export function mapText(ents: Ent[]) {
  return ents.map((e, i) => `// entity ${i}\r\n{\r\n` + Object.entries(e.k).map(([a, b]) => `"${a}" "${String(b).replace(/["\r\n]/g, ' ')}"\r\n`).join('') + e.prims.map((p, j) => p.text(j)).join('') + '}\r\n').join('')
}

/** corner points of a convex set of half spaces n.x <= d */
export function cornersOf(f: [V3, number][], eps = .06): V3[] {
  const out: V3[] = []
  for (let a = 0; a < f.length; a++) for (let b = a + 1; b < f.length; b++) { const u = cross(f[a][0], f[b][0]); for (let c = b + 1; c < f.length; c++) {
    const [A, dA] = f[a], [B, dB] = f[b], [C, dC] = f[c], det = dot(u, C); if (Math.abs(det) < 1e-6) continue
    const bc = cross(B, C), ca = cross(C, A), p: V3 = [0, 1, 2].map(i => (dA * bc[i] + dB * ca[i] + dC * u[i]) / det) as V3
    if (f.every(g => dot(g[0], p) - g[1] <= eps) && !out.some(q => Math.abs(p[0] - q[0]) < .05 && Math.abs(p[1] - q[1]) < .05 && Math.abs(p[2] - q[2]) < .05)) out.push(p)
  } }
  return out
}

/** Convex brush from outward polygons (counter clockwise seen from outside). */
export function convex(polys: { v: V3[]; sh: string; t?: number[] }[]) { return new Brush(polys.map(q => ({ p: [q.v[0], q.v[2], q.v[1]], sh: q.sh, t: q.t ?? T0() }))) }
export type Sides = string | { side: string; top?: string; bottom?: string; ends?: [string, string, string, string] }
/** poly counter clockwise seen from above; zt one height or one per corner (first three define the plane) */
export function prism(poly: [number, number][], z0: number, zt: number | number[], m: Sides, scale = .25): Brush {
  const s = typeof m === 'string' ? { side: m } : m, z = typeof zt === 'number' ? poly.map(() => zt) : zt, t = () => { const q = T0(); q[3] = q[4] = scale; return q }
  const hi = Math.max(...z) + 1, P = poly, o: { v: V3[]; sh: string; t: number[] }[] = [
    { v: [0, 1, 2].map(i => [P[i][0], P[i][1], z[i]] as V3), sh: s.top ?? s.side, t: t() }, { v: [2, 1, 0].map(i => [P[i][0], P[i][1], z0] as V3), sh: s.bottom ?? s.side, t: t() }]
  P.forEach((a, i) => { const b = P[(i + 1) % P.length]; o.push({ v: [[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], hi]], sh: s.ends?.[i] ?? s.side, t: t() }) })
  return convex(o)
}
export const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: Sides, scale = .25) => prism([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, m, scale)

export const stretchOf = (d: any): V3 => [d.sx ?? 1, d.sy ?? 1, d.sz ?? 1]
export const stretchBox = <T extends ArrayLike<number> | null | undefined>(b: T, d: any) => b ? [b[0] * (d.sx ?? 1), b[1] * (d.sy ?? 1), b[2] * (d.sx ?? 1), b[3] * (d.sy ?? 1)] as [number, number, number, number] : null
/** a ready building with the measures the user pulled it to; furniture keeps its size but moves along */
export function stretch<B extends { prims: Prim[]; ents: Ent[]; nodes: { o: V3 }[]; box: number[] }>(b: B, d: any): B {
  const k = stretchOf(d); if (k.every(v => v === 1)) return b
  const m = (v: V3): V3 => [v[0] * k[0], v[1] * k[1], v[2] * k[2]]
  return { ...b, prims: b.prims.map(p => p.scaled(k)), ents: b.ents.map(e => ({ k: e.k.origin ? { ...e.k, origin: m(e.k.origin.split(' ').map(Number) as V3).map(v => Math.round(v * 100) / 100).join(' ') } : e.k, prims: e.prims.map(p => p.scaled(k)) })), nodes: b.nodes.map(n => ({ ...n, o: m(n.o) })), box: stretchBox(b.box, d)! }
}

export interface Mark { p: V3; n: V3 }
/** faces the user painted with caulk: not drawn, not lit, still solid. A mark is a point on the face and its direction, in the space of the object. */
export function caulked<P extends Prim>(prims: P[], marks?: Mark[]): P[] {
  if (!marks?.length) return prims
  return prims.map(b => {
    if (!(b instanceof Brush)) return b; const pl = b.planes(), hit = new Set<number>()
    for (const m of marks) pl.forEach(([n, d], i) => { if (!hit.has(i) && dot(n, m.n) > .98 && Math.abs(dot(n, m.p) - d) < 1.2 && pl.every((q, j) => j === i || dot(q[0], m.p) <= q[1] + 1.5)) hit.add(i) })
    if (!hit.size) return b; const o = new Brush(b.faces.map((f, i) => hit.has(i) && !/^(common|sky)\//.test(f.sh) ? { ...f, sh: 'common/caulk' } : f)); o.detail = b.detail; o.fit = b.fit; o.lvl = b.lvl; o.shut = b.shut; o.smash = b.smash; return o as P
  })
}
