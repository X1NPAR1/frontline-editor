// The game draws at most 2045 fixed models at a time and leaves the rest out: things flicker in and out of sight.
// It counts what lies in the field of view (measured: 42 degrees to each side), so the plants are thinned until no view holds too many.
import type { Placed } from './world.ts'
import { SPECIES } from './plants.ts'

export const SEEMAX = 2000
const HALF = 44 * Math.PI / 180, DIRS = 36
type P2 = [number, number]

/** the order in which plants may go: those that stand in one another first, single ones last, small ones before trees */
export function crowdOrder(L: Placed[]): number[] {
  const n = L.length, reach = L.map(m => { const r = SPECIES[m.model]?.r ?? 0; return r ? Math.max(110, r * 2.2) : 90 }), small = L.map(m => !SPECIES[m.model]?.r), C = 256, cells = new Map<number, number[]>(), key = (x: number, y: number) => (Math.floor(x / C) + 4096) * 8192 + Math.floor(y / C) + 4096
  L.forEach((m, i) => { const k = key(m.p[0], m.p[1]); const c = cells.get(k); if (c) c.push(i); else cells.set(k, [i]) })
  const near: [number, number][][] = L.map((m, i) => { const o: [number, number][] = [], R = Math.ceil(reach[i] / C); for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) for (const j of cells.get(key(m.p[0] + a * C, m.p[1] + b * C)) ?? []) { if (j === i || small[j] && !small[i]) continue; const d = Math.hypot(L[j].p[0] - m.p[0], L[j].p[1] - m.p[1]); if (d < reach[i]) o.push([j, (1 - d / reach[i]) ** 2]) } return o })
  const back: [number, number][][] = L.map(() => []); near.forEach((l, i) => l.forEach(([j, w]) => back[j].push([i, w])))
  // a heap with old entries left in it: an entry counts only while its number is still the right one
  const w = near.map((l, i) => l.reduce((s, q) => s + q[1], 0) + (small[i] ? .35 : 0)), H: [number, number][] = [], out: number[] = [], gone = new Uint8Array(n)
  const push = (e: [number, number]) => { let i = H.push(e) - 1; while (i) { const q = (i - 1) >> 1; if (H[q][0] >= H[i][0]) break; [H[q], H[i]] = [H[i], H[q]]; i = q } }
  const pop = () => { const top = H[0], e = H.pop()!; if (H.length) { H[0] = e; for (let i = 0; ;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] > H[c][0]) c++; if (H[i][0] >= H[c][0]) break; [H[c], H[i]] = [H[i], H[c]]; i = c } } return top }
  w.forEach((v, i) => push([v, i]))
  while (H.length) { const [v, i] = pop(); if (gone[i] || v !== w[i]) continue; gone[i] = 1; out.push(i); for (const [j, q] of back[i]) if (!gone[j]) { w[j] -= q; push([w[j], j]) } }
  return out
}

const within = (x: number, y: number, P: P2[]) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c }
/** which plants stay so that nobody, wherever he stands and looks, has more than `max` models before him. `fixed` are the models that cannot go */
export function fitSight(L: Placed[], fixed: P2[], half: number, o: { max?: number; far?: number; step?: number; /** the line nobody gets past */ rim?: P2[] | null } = {}): boolean[] {
  const max = o.max ?? SEEMAX, keep = L.map(() => true); if (L.length + fixed.length <= max) return keep
  const far = o.far ? o.far + 200 : Infinity, step = o.step ?? Math.max(320, half / 9), P: P2[] = [...L.map(m => [m.p[0], m.p[1]] as P2), ...fixed], n = L.length, at: P2[] = []
  for (let x = -half + step / 2; x < half; x += step) for (let y = -half + step / 2; y < half; y += step) if (!o.rim || within(x, y, o.rim)) at.push([x, y])
  let rank: Int32Array | null = null; const D = 2 * Math.PI / DIRS, wide = Math.floor(HALF / D)
  for (const [x, y] of at) {
    const bins: number[][] = Array.from({ length: DIRS }, () => []), cnt = new Int32Array(DIRS)
    for (let i = 0; i < P.length; i++) { if (i < n && !keep[i]) continue; const dx = P[i][0] - x, dy = P[i][1] - y; if (dx * dx + dy * dy > far * far) continue; const b = Math.floor((Math.atan2(dy, dx) + Math.PI) / D) % DIRS; bins[b].push(i); cnt[b]++ }
    for (let d = 0; d < DIRS; d++) {
      let c = 0; for (let k = -wide; k <= wide; k++) c += cnt[(d + k + DIRS) % DIRS]; if (c <= max) continue
      if (!rank) { rank = new Int32Array(n); crowdOrder(L).forEach((i, k) => { rank![i] = k }) }
      const S: number[] = []; for (let k = -wide; k <= wide; k++) for (const i of bins[(d + k + DIRS) % DIRS]) if (i < n && keep[i]) S.push(i)
      S.sort((a, b) => rank![a] - rank![b]); for (const i of S.slice(0, c - max)) { keep[i] = false; const b = Math.floor((Math.atan2(P[i][1] - y, P[i][0] - x) + Math.PI) / D) % DIRS; cnt[b]-- }
    }
  }
  return keep
}
/** how far the player can see at most: 0 is without end */
export const seeFar = (p: { env: Record<string, any>; events: any[] }): number => { const f = [Number(p.env.fog) || 0]; JSON.stringify(p.events, (_, v) => { if (v && v.t === 'fog' && v.a) f.push(Number(v.a.n) || 0); return v }); return f.some(v => !v) ? 0 : Math.max(...f) }
