/** Which buildings nobody can get into: the body of the player is walked round them and tries every opening. Such a building is built like one that is only for show. */
import { Brush, CAULK, dot, stretchOf } from './mapfile.ts'
import type { Prim, V3 } from './mapfile.ts'
import type { Obj, Project } from './schema.ts'
import { zOf } from './storey.ts'
import { WALL_T, buildHouse, isConc, units } from './house.ts'
import { bodOf } from './cellar.ts'
import { hideInside } from './seal.ts'
import { dress, plugDoor, winEff } from './windows.ts'
import type { WinSpot } from './windows.ts'

/** half the width of the player, his height when he lies down, and how high he gets with a jump: all a little in his favour */
const R = 14, TALL = 28, JUMP = 48, C = 16, Z = 8
const NOWALL = /^sky\/|trigger|origin|hint|skip|areaportal|nodraw_n|clipmissile|clipshot|clipvehicle|clipai|clip_ai/
/** can somebody on foot get to a place in there? `prims`: what stands in his way, `from`: how high he can begin outside */
export function canEnter(prims: Prim[], from = 0, where?: number[], /** a roof alone makes it an inside */ roof = false): boolean {
  const L = prims.filter((b): b is Brush => b instanceof Brush && !b.smash && !b.faces.some(f => NOWALL.test(f.sh))).map(b => ({ v: b.verts(), P: b.planes(), lad: b.faces.some(f => /ladder/.test(f.sh)) })).filter(q => q.v.length > 3); if (!L.length) return true
  const lo = [0, 1, 2].map(k => Math.min(...L.map(q => Math.min(...q.v.map(p => p[k]))))), hi = [0, 1, 2].map(k => Math.max(...L.map(q => Math.max(...q.v.map(p => p[k]))))); lo[0] -= 64; lo[1] -= 64; hi[0] += 64; hi[1] += 64; lo[2] = 0 // the ground
  const n = [Math.ceil((hi[0] - lo[0]) / C) + 1, Math.ceil((hi[1] - lo[1]) / C) + 1, Math.ceil((hi[2] + 16 - lo[2]) / Z) + 1], N = n[0] * n[1], G = new Uint8Array(N * n[2]); if (G.length > 6e6) return true
  // 1: his body does not fit with its feet here, 2: a ladder is in reach
  for (const { v, P, lad } of L) {
    const a = [0, 1, 2].map(k => Math.min(...v.map(p => p[k]))), b = [0, 1, 2].map(k => Math.max(...v.map(p => p[k]))), g = lad ? R + 10 : R
    const i0 = Math.max(0, Math.ceil((a[0] - g - lo[0]) / C)), i1 = Math.min(n[0] - 1, Math.floor((b[0] + g - lo[0]) / C)), j0 = Math.max(0, Math.ceil((a[1] - g - lo[1]) / C)), j1 = Math.min(n[1] - 1, Math.floor((b[1] + g - lo[1]) / C)), k0 = Math.max(0, Math.ceil((a[2] - TALL - lo[2]) / Z)), k1 = Math.min(n[2] - 1, Math.floor((b[2] - lo[2]) / Z))
    const E = P.map(([u, d]) => [u[0], u[1], u[2], d + (Math.abs(u[0]) + Math.abs(u[1])) * g + Math.max(0, -u[2]) * TALL - .05])
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = lo[0] + i * C, y = lo[1] + j * C, z = lo[2] + k * Z; if (E.every(e => e[0] * x + e[1] * y + e[2] * z < e[3])) G[k * N + j * n[0] + i] |= lad ? 2 : 1 }
  }
  // how much higher he can still get from every place he reached
  const H = new Int8Array(G.length).fill(-1), up = JUMP / Z, Q: number[] = [], put = (c: number, h: number) => { if (G[c] & 1) return; if (G[c] & 2 || c < N || G[c - N] & 1) h = up; if (h > H[c]) { H[c] = h; Q.push(c) } }
  for (let k = 0; k < n[2] && lo[2] + k * Z <= Math.max(8, from); k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) if (!i || !j || i === n[0] - 1 || j === n[1] - 1) put(k * N + j * n[0] + i, up)
  while (Q.length) { const c = Q.pop()!, h = H[c], i = c % n[0], j = Math.floor(c % N / n[0]); if (i) put(c - 1, h); if (i < n[0] - 1) put(c + 1, h); if (j) put(c - n[0], h); if (j < n[1] - 1) put(c + n[0], h); if (c >= N) put(c - N, h); if (h > 0 && c + N < G.length) put(c + N, h - 1) }
  // standing with walls all round is being inside: a yard and a ruin count too, the ground under the eaves does not
  const E0 = 64 + 34, D8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]; let in0 = 0
const shut = (i: number, j: number, k: number) => { if (roof) for (let q = k + 6; q < n[2]; q++) if (G[q * N + j * n[0] + i] & 1) return true; let w = 0; for (const [a, b] of D8) for (let x = i + a, y = j + b; x >= 0 && y >= 0 && x < n[0] && y < n[1]; x += a, y += b) if (G[k * N + y * n[0] + x] & 1) { w++; break } return w > 6 }
  for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const x = i * C, y = j * C; if (x < E0 || y < E0 || x > hi[0] - lo[0] - E0 || y > hi[1] - lo[1] - E0) continue; for (let k = 0; k < n[2]; k++) { const c = k * N + j * n[0] + i; if (H[c] >= 0 && (!k || G[c - N] & 1) && shut(i, j, k) && ++in0 > 2) { if (where) where.push(x + lo[0], y + lo[1], k * Z + lo[2]); return true } } }
  return false
}
const locked = (k: any) => !k || k === 'locked' || k === 'blocked'
type Stock = { building(id: string): { prims: Prim[]; ents: { k: Record<string, any>; prims: Prim[] }[]; box: number[]; nodes: unknown[] } | null }
const known = new WeakMap<object, boolean>(), stock = new Map<string, boolean>()
/** does the building itself keep everybody out? */
function closed(o: Obj, A: Stock, from: number): boolean {
  if (o.t === 'house') { const h = buildHouse(o, false); return !canEnter([...h.prims, ...h.doors.filter(d => locked(d.kind)).flatMap(d => d.prims)], from) }
  const b = A.building(o.d.b); if (!b) return false; const D = b.ents.filter(e => e.k.targetname === 'fe_stockdoor'), key = JSON.stringify([o.d.b, from, o.d.dkind, o.d.dset]); let r = stock.get(key)
  if (r === undefined) stock.set(key, r = !canEnter([...b.prims, ...D.flatMap((e, i) => locked(o.d.dset?.[i]?.kind || o.d.dkind || 'open') ? e.prims.filter(q => !(q instanceof Brush && q.faces.some(f => f.sh === 'common/origin'))) : []), ...b.ents.filter(e => e !== undefined && !D.includes(e)).flatMap(e => /trigger/.test(e.k.classname ?? '') ? [] : e.prims)], from, undefined, b.nodes.length > 0)); return r
}
/** what one can stand on to get higher */
const STEP = new Set(['prop', 'block', 'house', 'building', 'rubble', 'vehicle', 'ladder', 'climb', 'bridge', 'wall', 'mg', 'flak', 'horn', 'camp', 'cut'])
const LARGE = new Set(['road', 'river', 'plants', 'border', 'edge', 'mount', 'farm', 'trench'])
/** the buildings of a map nobody can get into, where nothing of the author stands inside and no event uses them */
export function shutOff(p: Project, A: Stock, up: (o: Obj, box: number[]) => number = () => 0): Set<string> {
  const R0 = new Set<string>(), live = p.objs.filter(o => !o.hidden), T = live.filter(o => ['house', 'building'].includes(o.t) && !o.d.noin && o.d.seal !== false && !o.d.garrison && !o.d.bod && !(o.t === 'house' && bodOf(o))); if (!T.length) return R0
  const said = new Set([...JSON.stringify([p.events, p.talks, p.scenes, live.map(o => ({ ...o, id: '', d: { ...o.d, host: '' } }))]).matchAll(/"#?([A-Za-z]+\d+[\w-]*?)(?::[^"]*)?"/g)].map(m => m[1]))
  for (const o of T) {
    if (said.has(o.id)) continue; const box = o.t === 'house' ? [-o.d.w / 2, -o.d.l / 2, o.d.w / 2, o.d.l / 2] : A.building(o.d.b)?.box; if (!box) continue
    const k = o.t === 'building' ? stretchOf(o.d) : [1, 1, 1], b = [box[0] * k[0], box[1] * k[1], box[2] * k[0], box[3] * k[1]], c = Math.cos(o.yaw * Math.PI / 180), s = Math.sin(o.yaw * Math.PI / 180); let inside = false, near = false
    for (const q of live) { if (q === o || LARGE.has(q.t)) continue; const dx = q.p[0] - o.p[0], dy = q.p[1] - o.p[1], x = dx * c + dy * s, y = dy * c - dx * s, r = Math.max(0, (Math.max(q.d.w ?? 0, q.d.l ?? 0, ...((q.d.pts ?? []) as V3[]).map(v => 2 * Math.hypot(v[0], v[1])))) / 2) || 48
      const e = q.d.host === o.id ? 40 : 0; if (x > b[0] + e && x < b[2] - e && y > b[1] + e && y < b[3] - e) { inside = true; break } if (e) continue /* a sign on the wall outside */; if (!STEP.has(q.t) || q.t === 'wall' && (q.d.h ?? 128) > 56) continue; if (x > b[0] - r - 80 && x < b[2] + r + 80 && y > b[1] - r - 80 && y < b[3] + r + 80) near = true }
    if (inside) continue; const from = Math.ceil(Math.max(near ? 128 : 0, up(o, b)) / 16) * 16; let r = from ? undefined : known.get(o.d); if (r === undefined) { r = closed(o, A, from); if (!from) known.set(o.d, r) } if (r) R0.add(o.id)
  }
  return R0
}
/** the map as it is built: buildings nobody can get into have no inside */
export function sealed(p: Project, A: Stock, up?: (o: Obj, box: number[]) => number): Project { const S = shutOff(p, A, up); return S.size ? { ...p, objs: p.objs.map(o => S.has(o.id) ? { ...o, d: { ...o.d, noin: true, auto_in: true } } : o) } : p }
/** what is left to draw of a stock building for show, without its doors and window panes: they are drawn on their own */
export function outsideOf(A: Stock & { windows(id: string): WinSpot[] }, id: string): { prims: Prim[]; sees: (p: V3) => boolean } | null {
  const b = A.building(id); if (!b) return null; const o = { id: 'x', t: 'building', name: '', p: [0, 0, 0], yaw: 0, d: { b: id, noin: true } } as Obj, W = A.windows(id)
  const more = [...W.flatMap(q => q.door ? [plugDoor(q)] : dress(q, winEff(o, q))), ...b.ents.filter(e => e.k.targetname === 'fe_stockdoor').flatMap(e => e.prims.filter(q => !(q instanceof Brush && q.faces.some(f => f.sh === 'common/origin'))))]
  const h = hideInside([...b.prims, ...more]); return { prims: h.prims.slice(0, h.prims.length - more.length), sees: h.sees }
}
/** the same for a house of the workshop, quick enough to do it while it is being changed: faces that look into a room are not drawn */
export function outerFaces(o: Obj, l: Brush[]): Brush[] {
  if (o.d.roof === 'none' || o.d.burn && o.d.burn !== 'none' || isConc(o.d.style)) return l // one looks in from above or through the walls
  const U = units(o).map(u => [u.x - u.w / 2 + WALL_T - 1, u.y - u.l / 2 + WALL_T - 1, u.x + u.w / 2 - WALL_T + 1, u.y + u.l / 2 - WALL_T + 1, zOf(o, u.fl) - 2])
  return l.map(b => { const v = b.verts(), P = b.planes(); let any = false; const F = b.faces.map((f, i) => { if (/^(common|sky)\//.test(f.sh)) return f; const [n, d] = P[i], c = v.filter(q => Math.abs(dot(n, q) - d) < .15); if (c.length < 3) return f; if (!U.some(u => c.every(q => { const x = q[0] + n[0], y = q[1] + n[1], z = q[2] + n[2]; return x > u[0] && x < u[2] && y > u[1] && y < u[3] && z < u[4] }))) return f; any = true; return { ...f, sh: CAULK } }); if (!any) return b; const q = new Brush(F); q.detail = b.detail; q.fit = b.fit; q.lvl = b.lvl; q.shut = b.shut; q.smash = b.smash; return q })
}
