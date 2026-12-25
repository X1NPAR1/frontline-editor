/** Path points inside a house: looks where a man can walk between walls and furniture and joins doors, rooms and stairs that no straight line connects. */
import { FLOOR_H, furnitureBox, units } from './house.ts'
import type { House } from './house.ts'
import type { V3 } from './mapfile.ts'
import type { Obj } from './schema.ts'
const S = 6, R = 17, FAR = 200
export function houseWays(o: Obj, h: House): V3[] {
  const U = units(o), out: V3[] = [], x0 = Math.min(...U.map(u => u.x - u.w / 2)), y0 = Math.min(...U.map(u => u.y - u.l / 2)), nx = Math.ceil((Math.max(...U.map(u => u.x + u.w / 2)) - x0) / S) + 1, ny = Math.ceil((Math.max(...U.map(u => u.y + u.l / 2)) - y0) / S) + 1
  const box = h.prims.map(b => { const v = b.verts(), q = [0, 1, 2].flatMap(k => [Math.min(...v.map(p => p[k])), Math.max(...v.map(p => p[k]))]); if (b.faces[0].sh === 'common/clip') q[0] += 30 /* the foot of a slope */; return q })
  for (const p of h.props) { const b = p.solid ? furnitureBox(p) : null; if (b) box.push(b) }
  for (let f = 0; f < Math.max(...U.map(u => u.fl)); f++) {
    const z = f * FLOOR_H, free = new Uint8Array(nx * ny), ci = (v: number) => Math.round((v - x0) / S), cj = (v: number) => Math.round((v - y0) / S)
    const fill = (b: number[], e: number, v: number) => { for (let j = Math.max(0, Math.ceil((b[2] - e - y0) / S)); j <= Math.min(ny - 1, Math.floor((b[3] + e - y0) / S)); j++) for (let i = Math.max(0, Math.ceil((b[0] - e - x0) / S)); i <= Math.min(nx - 1, Math.floor((b[1] + e - x0) / S)); i++) free[j * nx + i] = v }
    if (!f) for (const u of U) fill([u.x - u.w / 2, u.x + u.w / 2, u.y - u.l / 2, u.y + u.l / 2], 0, 1); else for (const b of box) if (Math.abs(b[5] - z) < 1) fill(b, 0, 1)
    for (const u of U) if (f < u.fl) for (const d of [...h.gaps, ...h.doors]) if (f && Math.abs(d.size[0][2] - z) < 2) fill([Math.min(d.size[0][0], d.size[1][0]), Math.max(d.size[0][0], d.size[1][0]), Math.min(d.size[0][1], d.size[1][1]), Math.max(d.size[0][1], d.size[1][1])], 0, 1)
    for (const b of box) if (b[4] < z + 70 && b[5] > z + 19) fill(b, R, 0)
    const N: V3[] = [], cell: number[] = [], put = (p: V3) => { let c = -1, best = 1e9; const a = ci(p[0]), b = cj(p[1]); for (let i = a - 2; i <= a + 2; i++) for (let j = b - 2; j <= b + 2; j++) if (i >= 0 && j >= 0 && i < nx && j < ny && free[j * nx + i]) { const d = (i - a) ** 2 + (j - b) ** 2; if (d < best) { best = d; c = j * nx + i } } if (c >= 0) { N.push(p); cell.push(c) } return c >= 0 }
    for (const n of h.nodes) if (!h.fill.has(n) && Math.abs(n[2] - z) < 3) put(n)
    if (N.length < 2) continue
    const see = (a: number, b: number) => { const ax = a % nx, ay = Math.floor(a / nx), bx = b % nx, by = Math.floor(b / nx), k = Math.max(Math.abs(bx - ax), Math.abs(by - ay)); if (Math.hypot(bx - ax, by - ay) * S > FAR) return false; for (let i = 0; i <= k; i++) if (!free[Math.round(ay + (by - ay) * i / (k || 1)) * nx + Math.round(ax + (bx - ax) * i / (k || 1))]) return false; return true }
    const up: number[] = N.map((_, i) => i), root = (i: number): number => up[i] === i ? i : up[i] = root(up[i]), join = (i: number) => { for (let j = 0; j < N.length; j++) if (j !== i && root(j) !== root(i) && see(cell[i], cell[j])) up[root(j)] = root(i) }; N.forEach((_, i) => join(i))
    const closed = new Set<number>()
    for (let guard = 0; guard < 60; guard++) {
      const start = N.findIndex((_, i) => !closed.has(root(i))); if (start < 0) break; const me = root(start), from = new Int32Array(nx * ny).fill(-1), Q: number[] = [], goal = new Map<number, number>(); N.forEach((_, i) => { if (root(i) === me) { if (from[cell[i]] < 0) { from[cell[i]] = cell[i]; Q.push(cell[i]) } } else goal.set(cell[i], i) })
      let end = -1; for (let q = 0; q < Q.length && end < 0; q++) { const c = Q[q], x = c % nx; for (const [d, ok] of [[1, x < nx - 1], [-1, x > 0], [nx, true], [-nx, true]] as [number, boolean][]) { const n = c + d; if (!ok || n < 0 || n >= free.length || !free[n] || from[n] >= 0) continue; from[n] = c; if (goal.has(n)) { end = n; break } Q.push(n) } }
      if (end < 0) { closed.add(me); continue }
      const path = [end]; while (from[path[path.length - 1]] !== path[path.length - 1]) path.push(from[path[path.length - 1]]); let at = 0
      while (at < path.length - 1) { let k = path.length - 1; while (k > at + 1 && !see(path[at], path[k])) k--; at = k; if (at < path.length - 1) { const c = path[at], p: V3 = [x0 + c % nx * S, y0 + Math.floor(c / nx) * S, z]; N.push(p); cell.push(c); up.push(up.length); out.push(p); join(N.length - 1) } }
      const e = goal.get(end)!; up[root(e)] = root(start); for (let i = N.length - 1; i >= 0 && i >= N.length - path.length; i--) if (out.includes(N[i])) up[root(i)] = root(start)
    }
  }
  return out
}
