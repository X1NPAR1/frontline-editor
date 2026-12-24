/** CoD1 .bsp reader (IBSP v59, length before offset) and extraction of stock buildings as map primitives. */
import { Brush, Patch, T0, cornersOf, cross, dot, planeOf, sub, uvParams, box, type Ent, type Face, type Prim, type PVert, type V3 } from './mapfile.ts'
import { latin1 } from './bin.ts'
export interface Tri { sh: string; p: V3[]; uv: [number, number][]; n: V3; d: number; soup: number; used: boolean; lay: number }
export interface Soup { sh: number; fv: number; nv: number; fi: number; ni: number }
const AX: V3[] = [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]]

export class Bsp {
  v: DataView; lump: { off: number; len: number }[] = []; shaders: string[] = []; models: { mins: V3; maxs: V3; fs: number; ns: number; fb: number; nb: number }[] = []
  soups: Soup[] = []; firstSide: number[] = []; numSides: number[] = []; entText: string; ents: Record<string, string>[]
  constructor(b: Uint8Array) {
    const v = this.v = new DataView(b.buffer, b.byteOffset, b.byteLength)
    if (v.getUint32(0, true) !== 0x50534249 || v.getInt32(4, true) !== 59) throw new Error('not a CoD1 bsp')
    for (let i = 0; i < 33; i++) this.lump.push({ len: v.getInt32(8 + i * 8, true), off: v.getInt32(12 + i * 8, true) })
    const L = this.lump
    for (let i = 0; i < L[0].len / 72; i++) this.shaders.push(latin1(b.subarray(L[0].off + i * 72, L[0].off + i * 72 + 64)).split('\0')[0].replaceAll('\\', '/').replace(/^textures\//, ''))
    let acc = 0; for (let i = 0; i < L[4].len / 4; i++) { const n = v.getUint16(L[4].off + i * 4, true); this.numSides.push(n); this.firstSide.push(acc); acc += n }
    for (let i = 0; i < L[27].len / 48; i++) { const o = L[27].off + i * 48, f = (k: number) => v.getFloat32(o + k * 4, true), n = (k: number) => v.getInt32(o + k * 4, true); this.models.push({ mins: [f(0), f(1), f(2)], maxs: [f(3), f(4), f(5)], fs: n(6), ns: n(7), fb: n(10), nb: n(11) }) }
    for (let i = 0; i < L[6].len / 16; i++) { const o = L[6].off + i * 16; this.soups.push({ sh: v.getInt16(o, true), fv: v.getInt32(o + 4, true), nv: v.getInt16(o + 8, true), ni: v.getUint16(o + 10, true), fi: v.getInt32(o + 12, true) }) }
    this.entText = latin1(b.subarray(L[29].off, L[29].off + L[29].len)).split('\0')[0]
    this.ents = [...this.entText.matchAll(/\{([^}]*)\}/g)].map(m => Object.fromEntries([...m[1].matchAll(/"([^"]*)" "([^"]*)"/g)].map(q => [q[1], q[2]])))
  }
  sideBox(i: number) { const o = this.lump[3].off + this.firstSide[i] * 8, f = (k: number) => this.v.getFloat32(o + k * 8, true); return [f(0), f(2), f(4), f(1), f(3), f(5)] }
  faces(i: number): { n: V3; d: number; sh: string }[] {
    const v = this.v, out: { n: V3; d: number; sh: string }[] = []
    for (let k = 0; k < this.numSides[i]; k++) {
      const o = this.lump[3].off + (this.firstSide[i] + k) * 8, sh = this.shaders[v.getInt32(o + 4, true)] ?? 'common/caulk'
      if (k < 6) out.push({ n: AX[k], d: v.getFloat32(o, true) * (k & 1 ? 1 : -1), sh })
      else { const p = this.lump[2].off + v.getInt32(o, true) * 16; out.push({ n: [v.getFloat32(p, true), v.getFloat32(p + 4, true), v.getFloat32(p + 8, true)], d: v.getFloat32(p + 12, true), sh }) }
    }
    return out
  }
  tris(soup: number): Tri[] {
    const s = this.soups[soup], v = this.v, out: Tri[] = [], vo = this.lump[7].off, io = this.lump[8].off, lay = v.getInt16(this.lump[6].off + soup * 16 + 2, true)
    for (let k = 0; k + 2 < s.ni; k += 3) {
      const p: V3[] = [], uv: [number, number][] = []
      for (let j = 0; j < 3; j++) { const o = vo + (s.fv + v.getUint16(io + (s.fi + k + j) * 2, true)) * 44; p.push([v.getFloat32(o, true), v.getFloat32(o + 4, true), v.getFloat32(o + 8, true)]); uv.push([v.getFloat32(o + 12, true), v.getFloat32(o + 16, true)]) }
      const [n, d] = planeOf(p as [V3, V3, V3]); if (Math.hypot(...cross(sub(p[2], p[0]), sub(p[1], p[0]))) < 1e-3) continue
      out.push({ sh: this.shaders[s.sh], p, uv, n, d, soup, used: false, lay })
    }
    return out
  }
}
export type Box6 = [number, number, number, number, number, number]
const inB = (b: Box6, p: V3) => p[0] >= b[0] && p[1] >= b[1] && p[2] >= b[2] && p[0] <= b[3] && p[1] <= b[4] && p[2] <= b[5]
const SKIP = /^(sky\/|common\/(hint|portal|trigger|aitrig|clipplayer|clipmonster|areaportal|lightgrid))|\/ground\/|\/road\/|water|treeline|facade/i
const mid = (p: V3[]): V3 => [0, 1, 2].map(i => p.reduce((a, q) => a + q[i], 0) / p.length) as V3

export interface Piece { prims: Prim[]; ents: Ent[]; nodes: { cls: string; o: V3; yaw: number; fl?: string }[]; tris: { sh: string; p: number[]; uv: number[] }[] }
/** Everything of one stock building, local coordinates: x/y around `c`, z relative to `ground`. */
export function cutBuilding(b: Bsp, bx: Box6, ground: number, size: (sh: string) => [number, number]): Piece {
  const c: V3 = [(bx[0] + bx[3]) / 2, (bx[1] + bx[4]) / 2, ground], M = b.models, prims: Prim[] = [], ents: Ent[] = [], nodes: Piece['nodes'] = [], show: Piece['tris'] = []
  const tris: Tri[] = [], idx = new Map<string, number[]>(), key = (n: V3, d: number, e = 0) => `${Math.round(n[0] * 50)},${Math.round(n[1] * 50)},${Math.round(n[2] * 50)},${Math.round(d / 2) + e}`
  const org = (m: number): V3 => { const e = b.ents.find(q => q.model === '*' + m); return (e?.origin ?? '0 0 0').split(' ').map(Number) as V3 }
  const loc = (p: V3): V3 => sub(p, c)
  // which brush models belong to the house
  const own: { m: number; o: V3; e: Record<string, string> }[] = []
  b.ents.forEach(e => { if (!e.model?.startsWith('*') || /^trigger|^info/.test(e.classname)) return; const m = +e.model.slice(1), o = org(m), q = M[m]; if (!q) return; if (inB(bx, mid([q.mins, q.maxs].map(p => [p[0] + o[0], p[1] + o[1], p[2] + o[2]] as V3)))) own.push({ m, o, e }) })
  const addT = (m: number, o: V3) => { for (let s = M[m].fs; s < M[m].fs + M[m].ns; s++) for (const t of b.tris(s)) {
    t.p = t.p.map(p => [p[0] + o[0], p[1] + o[1], p[2] + o[2]]); t.d = dot(t.n, t.p[0]); if (!inB(bx, mid(t.p)) || SKIP.test(t.sh)) continue
    const k = key(t.n, t.d); (idx.get(k) ?? idx.set(k, []).get(k)!).push(tris.length); tris.push(t); show.push({ sh: t.sh, p: t.p.flatMap(loc), uv: t.uv.flat() }) } }
  addT(0, [0, 0, 0]); own.forEach(q => addT(q.m, q.o))
  const brush = (i: number, o: V3): Brush | null => {
    let f = b.faces(i).map(q => ({ ...q, d: q.d + dot(q.n, o) })), v = cornersOf(f.map(q => [q.n, q.d] as [V3, number])); if (v.length < 4) return null
    // q3map rounds corners to whole units and stops at faces that collapse: such a brush stays as an unseen solid and its stock triangles are drawn instead
    const frail = v.some((x, a) => v.some((y, e) => e > a && Math.hypot(...sub(x, y)) < 1.45)) || f.length > 24
    if (frail && f.length > 14) { // the light tool allows 128 sides after its own bevels: keep the big faces and the box
      const big = f.map(q => { const c = v.filter(p => Math.abs(dot(q.n, p) - q.d) < .15), e = [0, 1, 2].map(k => Math.max(...c.map(x => x[k])) - Math.min(...c.map(x => x[k]))).sort((x, y) => y - x); return { q, a: c.length < 3 ? 0 : e[0] * e[1] } }).sort((x, y) => y.a - x.a).slice(0, 8).map(x => x.q)
      f = [...big, ...AX.map((n, k) => ({ n, d: Math.max(...v.map(p => dot(p, n))), sh: 'common/caulk' })).filter(x => !big.some(q => dot(q.n, x.n) > .999))]; v = cornersOf(f.map(q => [q.n, q.d] as [V3, number])); if (v.length < 4) return null
    }
    const out: Face[] = []
    for (const q of f) {
      const fc = v.filter(p => Math.abs(dot(q.n, p) - q.d) < .15); if (fc.length < 3) continue
      let t = T0()
      if (frail && !/^(common|sky)\//.test(q.sh)) q.sh = 'common/caulk'
      if (!/^(common|sky)\//.test(q.sh)) {
        let best: Tri | null = null
        for (const e of [0, -1, 1]) for (const k of idx.get(key(q.n, q.d, e)) ?? []) { const T = tris[k]; if (T.sh !== q.sh || dot(T.n, q.n) < .999) continue; const m = mid(T.p); if (f.every(g => dot(g.n, m) - g.d < .3)) { T.used = true; best ??= T } }
        if (best) {
          const [w, h] = size(q.sh), P = best.p, e1 = sub(P[1], P[0]), e2 = sub(P[2], P[0]), a = dot(e1, e1), bb = dot(e1, e2), cc = dot(e2, e2), det = a * cc - bb * bb
          const aff = (x: number[]): [V3, number] => { const v1 = x[1] - x[0], v2 = x[2] - x[0], s = (v1 * cc - v2 * bb) / det, r = (v2 * a - v1 * bb) / det, A = [0, 1, 2].map(j => s * e1[j] + r * e2[j]) as V3; return [A, x[0] - dot(A, P[0])] }
          if (Math.abs(det) > 1e-6) { const [U, ou] = aff(best.uv.map(z => z[0] * w)), [V, ov] = aff(best.uv.map(z => z[1] * h)); if (dot(U, U) > 1e-9 && dot(V, V) > 1e-9) t = [...uvParams(q.n, q.d - dot(q.n, c), U, V, ou + dot(U, c), ov + dot(V, c)), 0, 0, 0, 0] }
        }
      }
      const cen = loc(mid(fc)), u0 = cross(q.n, Math.abs(q.n[2]) < .9 ? [0, 0, 1] : [1, 0, 0]), l = Math.hypot(...u0), u: V3 = [u0[0] / l, u0[1] / l, u0[2] / l], w2 = cross(q.n, u)
      let p2 = cen.map((x, j) => x + 64 * w2[j]) as V3, p3 = cen.map((x, j) => x + 64 * u[j]) as V3
      if (dot(planeOf([cen, p2, p3])[0], q.n) < 0) [p2, p3] = [p3, p2]
      out.push({ p: [cen, p2, p3], sh: q.sh, t })
    }
    return out.length >= 4 ? new Brush(out) : null
  }
  for (let i = M[0].fb; i < M[0].fb + M[0].nb; i++) {
    const s = b.sideBox(i), m: V3 = [(s[0] + s[3]) / 2, (s[1] + s[4]) / 2, (s[2] + s[5]) / 2]; if (!inB(bx, m)) continue
    const f = b.faces(i); if (f.every(q => SKIP.test(q.sh)) || (f.length > 60 && f.every(q => q.sh.startsWith('common/')))) continue
    const q = brush(i, [0, 0, 0]); if (q) prims.push(q)
  }
  own.forEach(({ m, o, e }) => {
    const p: Prim[] = []; for (let i = M[m].fb; i < M[m].fb + M[m].nb; i++) { const q = brush(i, o); if (q) p.push(q) }
    if (!p.length) return
    const door = /door/i.test(JSON.stringify(e)) && e.classname === 'script_brushmodel'
    if (door) { const g = loc(o); p.push(box(g[0] - 4, g[1] - 4, g[2] - 4, g[0] + 4, g[1] + 4, g[2] + 4, 'common/origin')); ents.push({ k: { classname: 'script_brushmodel', targetname: 'fe_stockdoor', spawnflags: '1' }, prims: p }) }
    else p.forEach(q => { if (!(q as Brush).faces.some(f => f.sh === 'common/origin')) prims.push(q) })
  })
  // roofs, broken floors ...: triangles that lie on no brush, paired into quads where they fit
  // slivers and triangles without a usable texture direction stop q3map
  const sound = (t: Tri) => { const n = cross(sub(t.p[1], t.p[0]), sub(t.p[2], t.p[0])), a = Math.hypot(...n), e = Math.max(Math.hypot(...sub(t.p[1], t.p[0])), Math.hypot(...sub(t.p[2], t.p[0])), Math.hypot(...sub(t.p[2], t.p[1]))); if (a < 2 || a / e < 1.1) return false
    const [u, v, w] = t.uv, d = (v[0] - u[0]) * (w[1] - u[1]) - (w[0] - u[0]) * (v[1] - u[1]); if (Math.abs(d) < 1e-6) t.uv = t.p.map(q => [(q[0] + q[1]) / 128, (q[2] + q[1] * .5) / 128]); return true }
  const free = tris.filter(t => !t.used && sound(t)), ed = new Map<string, [number, number][]>(), rk = (p: V3) => p.map(x => Math.round(x * 10)).join(), ek = (t: Tri, j: number) => t.soup + '|' + [rk(t.p[j]), rk(t.p[(j + 1) % 3])].sort().join('|')
  free.forEach((t, i) => { for (let j = 0; j < 3; j++) { const k = ek(t, j); (ed.get(k) ?? ed.set(k, []).get(k)!).push([i, j]) } })
  // a quad with three corners on one line makes q3map divide by zero, whichever way it splits it
  const bent = (a: V3, c: V3, d: V3) => Math.hypot(...cross(sub(c, a), sub(d, a))) > 2
  const done = new Set<number>(), col = (t: Tri, j: number): PVert => [...loc(t.p[j]), ...t.uv[j], 255, 255, 255, 255] as PVert
  free.forEach((t, i) => {
    if (done.has(i)) return; done.add(i)
    for (let j = 0; j < 3; j++) for (const [o, k] of ed.get(ek(t, j))!) if (!done.has(o) && dot(free[o].n, t.n) > .9995 && bent(t.p[(j + 2) % 3], t.p[j], free[o].p[(k + 2) % 3]) && bent(t.p[(j + 2) % 3], t.p[(j + 1) % 3], free[o].p[(k + 2) % 3])) {
      done.add(o); prims.push(new Patch(t.sh, [[col(t, (j + 2) % 3), col(t, j)], [col(t, (j + 1) % 3), col(free[o], (k + 2) % 3)]])); return
    }
    prims.push(new Patch(t.sh, [[col(t, 0), col(t, 1)], [col(t, 2), col(t, 2)]]))
  })
  b.ents.forEach(e => {
    if (!e.origin) return; const o = e.origin.split(' ').map(Number) as V3; if (!inB(bx, o)) return
    const yaw = +(e.angles?.split(' ')[1] ?? e.angle ?? 0), l = loc(o)
    if (/^node_(pathnode|cover|concealment)/.test(e.classname)) nodes.push({ cls: e.classname, o: l, yaw, fl: e.spawnflags })
    else if (e.classname === 'misc_model' && !/tree|foliage|grass|vehicle|brush_/.test(e.model ?? '')) ents.push({ k: { classname: 'misc_model', model: e.model, ...(e.modelscale ? { modelscale: e.modelscale } : {}), angles: e.angles ?? '0 0 0', origin: l.join(' ') }, prims: [] })
    else if (e.classname === 'light' && !e.targetname) { const { target: _t, ...k } = e; ents.push({ k: { ...k, origin: l.join(' ') }, prims: [] }) }
  })
  return { prims, ents, nodes, tris: show }
}
