/** Where a house of the original map left, its ground was never there: the map maker drew none below it. This lays ground over
 *  the open place. It joins the height of the ground around it and carries on the picture and light of that ground. */
import type { Bsp } from './bsp.ts'
import { EARTH, leaves, takes, type Cuts, type Part } from './cut.ts'
import type { V3 } from './mapfile.ts'
const LAYER = /decal|trans\d|blend|water|^sky\//i, STEP = 16, TILE = 8
export interface Lay { sh: number; lm: number; pos: number[]; uv: number[]; uv1: number[]; nor: V3; col: number[]; tiles: number[][] /** corners of three */ }
/** the ground to lay for each piece that left; null where nothing is open */
export function layOf(b: Bsp, C: Cuts['out'], only?: number): (Lay | null)[] {
  const v = b.v, vo = b.lump[7].off, io = b.lump[8].off, M = b.models[0]
  const R = C.map((q, i) => { if (q.earth || q.fill === false || only !== undefined && i !== only) return null
    const x0 = Math.floor((q.box[0] - 64) / 32) * 32, y0 = Math.floor((q.box[1] - 64) / 32) * 32, nx = Math.ceil((q.box[3] + 64 - x0) / 32) * 2 + 1, ny = Math.ceil((q.box[4] + 64 - y0) / 32) * 2 + 1
    return { x0, y0, nx, ny, lo: q.box[2] - 160, hi: q.box[2] + Math.min(200, (q.box[5] - q.box[2]) / 2), z: new Float32Array(nx * ny).fill(-1e9), by: new Int32Array(nx * ny).fill(-1), was: new Uint8Array(nx * ny) } })
  const T: { sh: number; lm: number; i: number[]; p: V3[] }[] = [], at = (i: number): V3 => [v.getFloat32(vo + i * 44, true), v.getFloat32(vo + i * 44 + 4, true), v.getFloat32(vo + i * 44 + 8, true)]
  for (let s = M.fs; s < M.fs + M.ns; s++) {
    const q = b.soups[s], sh = b.shaders[q.sh] ?? ''; if (/^(sky|common|sfx)\//.test(sh) || LAYER.test(sh) || !takes(sh, true)) continue; const P: V3[] = Array.from({ length: q.nv }, (_, i) => at(q.fv + i))
    const mm = [1e9, 1e9, -1e9, -1e9]; for (const p of P) { mm[0] = Math.min(mm[0], p[0]); mm[1] = Math.min(mm[1], p[1]); mm[2] = Math.max(mm[2], p[0]); mm[3] = Math.max(mm[3], p[1]) }
    const near = R.filter(r => r && mm[0] <= r.x0 + r.nx * STEP && mm[2] >= r.x0 && mm[1] <= r.y0 + r.ny * STEP && mm[3] >= r.y0); if (!near.length) continue
    for (let k = 0; k + 2 < q.ni; k += 3) {
      const I = [0, 1, 2].map(j => v.getUint16(io + (q.fi + k + j) * 2, true)), p = I.map(i => P[i]) as [V3, V3, V3], gone = leaves(C, sh, p.flat(), 0, 3, 6), x = [p[1][0] - p[0][0], p[1][1] - p[0][1], p[2][0] - p[0][0], p[2][1] - p[0][1]], det = x[0] * x[3] - x[1] * x[2]
      if (!gone) { const u = [0, 1, 2].map(c => p[1][c] - p[0][c]), w = [0, 1, 2].map(c => p[2][c] - p[0][c]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], det], L = Math.hypot(...n); if (L < 1e-3 || Math.abs(det) / L < .6) continue }
      let t = -1
      for (const r of near) {
        const a = Math.max(0, Math.ceil((Math.min(p[0][0], p[1][0], p[2][0]) - r!.x0) / STEP - (gone ? 1 : .01))), c = Math.min(r!.nx - 1, Math.floor((Math.max(p[0][0], p[1][0], p[2][0]) - r!.x0) / STEP + (gone ? 1 : .01))), d = Math.max(0, Math.ceil((Math.min(p[0][1], p[1][1], p[2][1]) - r!.y0) / STEP - (gone ? 1 : .01))), e = Math.min(r!.ny - 1, Math.floor((Math.max(p[0][1], p[1][1], p[2][1]) - r!.y0) / STEP + (gone ? 1 : .01)))
        for (let j = d; j <= e; j++) for (let i = a; i <= c; i++) {
          const n = j * r!.nx + i; if (gone && Math.abs(det) < 1e-3) { r!.was[n] = 1; continue }
          const X = r!.x0 + i * STEP - p[0][0], Y = r!.y0 + j * STEP - p[0][1], f = (X * x[3] - Y * x[2]) / det, g = (Y * x[0] - X * x[1]) / det, tol = gone ? .3 : 1e-3; if (f < -tol || g < -tol || f + g > 1 + tol) continue
          if (gone) { r!.was[n] = 1; continue } const z = p[0][2] + f * (p[1][2] - p[0][2]) + g * (p[2][2] - p[0][2]); if (z < r!.lo || z > r!.hi || z <= r!.z[n]) continue
          if (t < 0) t = T.push({ sh: q.sh, lm: v.getInt16(b.lump[6].off + s * 16 + 2, true), i: I.map(k => q.fv + k), p }) - 1
          r!.z[n] = z; r!.by[n] = t
        }
      }
    }
  }
  return R.map(r => {
    if (!r) return null; const { nx, ny, z, by, was } = r, has = (n: number) => by[n] >= 0, cells: [number, number][] = [], need = new Uint8Array(nx * ny)
    for (let j = 0; j + 2 < ny; j += 2) for (let i = 0; i + 2 < nx; i += 2) { let w = false, open = false; for (let a = 0; a < 3; a++) for (let c = 0; c < 3; c++) { const n = (j + a) * nx + i + c; w ||= !!was[n]; open ||= !has(n) } if (w && open) cells.push([i, j]) }
    if (!cells.length) return null
    // the height: as the ground where there is some, in between like a cloth held at its rim
    for (const [i, j] of cells) for (let a = 0; a < 3; a++) for (let c = 0; c < 3; c++) need[(j + a) * nx + i + c] = 1
    const rim = new Map<number, number>(); let sum = 0, cnt = 0; for (let n = 0; n < need.length; n++) if (need[n] && has(n)) { sum += z[n]; cnt++; const s = T[by[n]].sh; if (EARTH.test(b.shaders[s])) rim.set(s, (rim.get(s) ?? 0) + 1) }
    if (!cnt || !rim.size) return null; const free: number[] = []; for (let n = 0; n < need.length; n++) if (need[n] && !has(n)) { z[n] = sum / cnt; free.push(n) }
    for (let k = 0; k < 400; k++) { let far = 0; for (const n of free) { const i = n % nx; let s = 0, m = 0; for (const q of [i ? n - 1 : -1, i < nx - 1 ? n + 1 : -1, n - nx, n + nx]) if (q >= 0 && q < need.length && need[q]) { s += z[q]; m++ } const t = s / m; far = Math.max(far, Math.abs(t - z[n])); z[n] = t } if (far < .02) break }
    // the picture that is used most along the rim, lit like the middle one of its places
    const sh = [...rim].sort((x, y) => y[1] - x[1])[0][0], lit = (t: number) => { const q = T[t]; if (q.lm < 0) return 128; const u = Math.min(511, Math.max(0, Math.floor(v.getFloat32(vo + q.i[0] * 44 + 20, true) * 512))), w = Math.min(511, Math.max(0, Math.floor(v.getFloat32(vo + q.i[0] * 44 + 24, true) * 512))), o = b.lump[1].off + q.lm * 786432 + (w * 512 + u) * 3; return v.getUint8(o) + v.getUint8(o + 1) + v.getUint8(o + 2) }
    const L = [...new Set(Array.from(by).filter((t, n) => t >= 0 && need[n] && T[t].sh === sh))].map(t => [t, lit(t)]).sort((x, y) => x[1] - y[1]), ref = T[L[L.length >> 1][0]], [A, B, D] = ref.p, V = ref.i.map(i => vo + i * 44), uvs = V.map(o => [v.getFloat32(o + 12, true), v.getFloat32(o + 16, true)]), det = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0])
    const uvAt = (x: number, y: number) => { const f = ((x - A[0]) * (D[1] - A[1]) - (y - A[1]) * (D[0] - A[0])) / det, g = ((y - A[1]) * (B[0] - A[0]) - (x - A[0]) * (B[1] - A[1])) / det; return [0, 1].map(c => uvs[0][c] + f * (uvs[1][c] - uvs[0][c]) + g * (uvs[2][c] - uvs[0][c])) }
    const o: Lay = { sh, lm: ref.lm, pos: [], uv: [], uv1: [v.getFloat32(V[0] + 20, true), v.getFloat32(V[0] + 24, true)], nor: [0, 0, 1], col: [0, 1, 2].map(k => v.getUint8(V[0] + 40 + k)).concat(255), tiles: [] }, id = new Map<number, number>(), tl = new Map<string, number[]>(), pt = (n: number) => { let k = id.get(n); if (k === undefined) { id.set(n, k = o.pos.length / 3); const x = r.x0 + (n % nx) * STEP, y = r.y0 + Math.floor(n / nx) * STEP; o.pos.push(x, y, z[n] - 1); o.uv.push(...uvAt(x, y)) } return k }
    for (const [i, j] of cells) { const k = `${Math.floor(i / 2 / TILE)},${Math.floor(j / 2 / TILE)}`, l = tl.get(k) ?? tl.set(k, []).get(k)!, a = pt(j * nx + i), c = pt(j * nx + i + 2), e = pt((j + 2) * nx + i), f = pt((j + 2) * nx + i + 2); if (det > 0) l.push(a, c, f, a, f, e); else l.push(a, f, c, a, e, f) }
    o.tiles = [...tl.values()]; return o
  })
}
/** the ground as parts of the map file: drawn and solid */
export function layParts(b: Bsp, C: Cuts['out']): Part[] {
  const v = b.v, po = b.lump[24].off, hard = new Set<number>(); let any = -1; for (let i = 0; i < b.lump[24].len / 16; i++) { const s = v.getUint16(po + i * 16, true); if (v.getUint16(po + i * 16 + 2, true) !== 1) continue; hard.add(s); if (any < 0 && /\/ground\//.test(b.shaders[s])) any = s }
  return layOf(b, C).flatMap(l => { if (!l) return []; const lo: V3 = [1e9, 1e9, 1e9], hi: V3 = [-1e9, -1e9, -1e9]; l.pos.forEach((x, i) => { lo[i % 3] = Math.min(lo[i % 3], x); hi[i % 3] = Math.max(hi[i % 3], x) })
    const solid = hard.has(l.sh) ? l.sh : any, P: Part = { lo, hi, soups: [], brushes: [], patches: [] }
    for (const t of l.tiles) {
      const m = new Map<number, number>(), idx = t.map(i => { let k = m.get(i); if (k === undefined) m.set(i, k = m.size); return k }), vert = new Uint8Array(m.size * 44), d = new DataView(vert.buffer), pv = new Uint8Array(m.size * 12), pd = new DataView(pv.buffer)
      for (const [i, k] of m) { const o = k * 44; for (let c = 0; c < 3; c++) { d.setFloat32(o + c * 4, l.pos[i * 3 + c], true); pd.setFloat32(k * 12 + c * 4, l.pos[i * 3 + c], true); d.setFloat32(o + 28 + c * 4, l.nor[c], true) } d.setFloat32(o + 12, l.uv[i * 2], true); d.setFloat32(o + 16, l.uv[i * 2 + 1], true); d.setFloat32(o + 20, l.uv1[0], true); d.setFloat32(o + 24, l.uv1[1], true); vert.set(l.col, o + 40) }
      P.soups.push({ sh: l.sh, lm: l.lm, vert, idx }); if (solid < 0) continue
      const head = new Uint8Array(16), h = new DataView(head.buffer); h.setUint16(0, solid, true); h.setUint16(2, 1, true); h.setUint16(4, m.size, true); h.setUint16(6, idx.length, true); P.patches.push({ head, vert: pv, idx: new Uint8Array(Uint16Array.from(idx).buffer) })
    }
    return [P] })
}
