/** Another light on a ready map. The light tool works out the map twice, once as it is and once as wanted; what differs is put onto the original light. So a map whose light nobody touched stays the same to the last byte. */
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { entText } from './base.ts'
import { Bsp } from './bsp.ts'
import { N, num, relitEnts } from './lightset.ts'
import type { K, Relit } from './lightset.ts'

/** the original light `o` with what the tool sees change from `a` to `b`: darker in proportion, brighter by what is added */
export function mixLight(o: Uint8Array, a: Uint8Array, b: Uint8Array): Uint8Array {
  // the tool makes deep shadows darker than those of the ready map: how bright the map is where the tool shows a value is read from the map itself
  if (a.length > 3000) { const F = [0, 1, 2].map(c => curve(a, o, c)); const n = new Uint8Array(o.length); for (let i = 0; i < n.length; i++) { const p = a[i], q = b[i]; if (p === q) { n[i] = o[i]; continue } const f = F[i % 3], P = f[p], Q = f[q]; n[i] = Math.min(255, Math.round(Q < P ? o[i] * (Q + 1) / (P + 1) : o[i] + Q - P)) } return n }
  const n = new Uint8Array(o.length); for (let i = 0; i < n.length; i++) { const p = a[i], q = b[i]; n[i] = p === q ? o[i] : q < p ? Math.round(o[i] * (q + 1) / (p + 1)) : Math.min(255, o[i] + q - p) } return n
}
/** for every value of the tool the usual value of the map, never falling */
export function curve(a: Uint8Array, o: Uint8Array, c: number): Float64Array {
  const H = new Uint32Array(65536), N = new Uint32Array(256); for (let i = c; i < a.length; i += 3) if (a[i] || o[i]) { H[a[i] * 256 + o[i]]++; N[a[i]]++ }
  const G: { x: number; y: number; w: number; n: number }[] = []; for (let v = 1; v < 256; v++) { if (N[v] < 20) continue; let k = 0, m = 0; while ((k += H[v * 256 + m]) < N[v] / 2) m++; G.push({ x: v * N[v], y: m, w: N[v], n: N[v] }); while (G.length > 1 && G[G.length - 2].y > G[G.length - 1].y) { const q = G.pop()!, p = G[G.length - 1]; p.y = (p.y * p.w + q.y * q.w) / (p.w + q.w); p.x += q.x; p.w += q.w } }
  const P: [number, number][] = [[0, 0], ...G.map(g => [g.x / g.w, g.y] as [number, number])], l = P[P.length - 1]; if (l[0] < 255) P.push([255, Math.max(l[1], Math.min(255, l[0] ? l[1] * 255 / l[0] : 255))]); const f = new Float64Array(256)
  for (let v = 0, k = 0; v < 256; v++) { while (k < P.length - 2 && P[k + 1][0] < v) k++; const [p, q] = [P[k], P[k + 1]]; f[v] = p[1] + (q[1] - p[1]) * Math.max(0, Math.min(1, (v - p[0]) / (q[0] - p[0] || 1))) } return f
}
/** a map file with some lumps exchanged */
export function withLumps(b: Bsp, put: Record<number, Uint8Array>): Uint8Array {
  const src = new Uint8Array(b.v.buffer, b.v.byteOffset, b.v.byteLength), L = b.lump.map((l, i) => put[i] ?? src.subarray(l.off, l.off + l.len)); let at = 8 + 33 * 8; const off = L.map(l => { at = (at + 3) & ~3; const o = at; at += l.length; return o }), out = new Uint8Array(at), v = new DataView(out.buffer); out.set(src.subarray(0, 8)); L.forEach((l, i) => { v.setInt32(8 + i * 8, l.length, true); v.setInt32(12 + i * 8, off[i], true); out.set(l, off[i]) }); return out
}
/** what the light tool writes besides the lit pages: how things and soldiers are lit */
const LIT = [19, 21, 30]
export type Flare = (file: string, part: number) => Promise<void>
/** The map with its new light. `flare` lights a file in place; `cache` keeps results, `dir` is where the tool may work */
export async function relight(bsp: Bsp, name: string, r: Relit, dir: string, cache: string | null, flare: Flare): Promise<Bsp> {
  const id = createHash('sha1').update(name + bsp.v.byteLength + 'v1'), keep = (k: string) => cache && path.join(cache, `${name}_${createHash('sha1').update(id.copy().digest('hex') + k).digest('hex').slice(0, 12)}.bsp`), raw = (b: Bsp, i: number) => new Uint8Array(b.v.buffer, b.v.byteOffset + b.lump[i].off, b.lump[i].len)
  const pass = async (R: Relit | null, part: number): Promise<Bsp> => {
    const k = keep('pass' + JSON.stringify(R)); if (k && fs.existsSync(k)) return new Bsp(fs.readFileSync(k)); const f = path.join(dir, `fe_light_${name}.bsp`), vis = raw(bsp, 28), n = vis.length ? new DataView(vis.buffer, vis.byteOffset).getInt32(0, true) : 1
    fs.mkdirSync(dir, { recursive: true }); try {
      fs.writeFileSync(f, withLumps(bsp, { 29: Buffer.from(entText(relitEnts(bsp.ents, R)), 'latin1') })); fs.writeFileSync(f.replace(/bsp$/, 'prt'), `PRT1\n${n}\n0\n0\n`); await flare(f, part); const out = fs.readFileSync(f), b = new Bsp(out); if (b.lump[1].len !== bsp.lump[1].len) throw new Error('light pages differ')
      if (k) { fs.mkdirSync(path.dirname(k), { recursive: true }); fs.writeFileSync(k, out) } return b
    } finally { for (const e of ['.bsp', '.prt', '.lin']) fs.rmSync(f.slice(0, -4) + e, { force: true }) }
  }
  const a = await pass(null, 0), b = await pass(r, 1), put: Record<number, Uint8Array> = { 1: mixLight(raw(bsp, 1), raw(a, 1), raw(b, 1)) }; for (const i of LIT) if (b.lump[i].len) put[i] = raw(b, i)
  // every model carries the light that falls on it
  const P = (e?: K) => { const v = num(e?.lightingPrecalc); return v.length === 3 && v.every(Number.isFinite) ? v : null }, ents = relitEnts(bsp.ents, r).map((e, i) => { const o = P(e), p = P(a.ents[i]), q = P(b.ents[i]); return o && p && q ? { ...e, lightingPrecalc: o.map((v, c) => N(q[c] < p[c] ? v * (q[c] + .01) / (p[c] + .01) : v + q[c] - p[c])).join(' ') } : e })
  put[29] = Buffer.from(entText(soft(ents, r)), 'latin1'); return new Bsp(Buffer.from(withLumps(bsp, put)))
}
/** the game lights men and things in the shadow with this value alone; a sun from another side puts many of them there */
const soft = (E: K[], r: Relit): K[] => r.sunyaw === undefined && r.sunpitch === undefined ? E : E.map((e, i) => i ? e : { ...e, ambient: N(Math.max(+(e.ambient ?? 0) || 0, .16 * (r.amb ?? 1) * (r.bright ?? 1))) })
/** the entities that stay in the mission, with the light of the changed map */
export function relitKeep(keep: K[], lit: Bsp, r: Relit): K[] { const at = (e: K) => e.origin + '|' + e.model, M = new Map(lit.ents.filter(e => e.lightingPrecalc).map(e => [at(e), e.lightingPrecalc])); return soft(relitEnts(keep, r), r).map(e => e.lightingPrecalc && M.has(at(e)) ? { ...e, lightingPrecalc: M.get(at(e))! } : e) }
