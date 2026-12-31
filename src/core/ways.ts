/** Path points inside a house: looks where a man can walk between walls and furniture and joins doors, rooms and stairs that no straight line connects. */
import { zOf } from './storey.ts'
import { furnitureBox, pitOf, units } from './house.ts'
import type { House } from './house.ts'
import { RING, partsOf } from './cellarshape.ts'
import { bodOf } from './cellar.ts'
import type { V3 } from './mapfile.ts'
import type { Obj } from './schema.ts'
const S = 6, R = 17, FAR = 200, WIDE = 15.5
export const houseWays = (o: Obj, h: House): V3[] => houseNet(o, h).ways
/** the points to add, and the places shut in by furniture on all sides: nobody may be sent there */
export function houseNet(o: Obj, h: House): { ways: V3[]; lost: V3[] } {
  const U = units(o), P = bodOf(o) ? partsOf(o.d.base, o.d.w, o.d.l)?.map(r => [r[0] - RING, r[1] - RING, r[2] + RING, r[3] + RING]) ?? [] : [], out: V3[] = [], lost: V3[] = [], x0 = Math.min(...U.map(u => u.x - u.w / 2), ...P.map(r => r[0])), y0 = Math.min(...U.map(u => u.y - u.l / 2), ...P.map(r => r[1])), nx = Math.ceil((Math.max(...U.map(u => u.x + u.w / 2), ...P.map(r => r[2])) - x0) / S) + 1, ny = Math.ceil((Math.max(...U.map(u => u.y + u.l / 2), ...P.map(r => r[3])) - y0) / S) + 1
  const box = h.prims.filter(b => !b.deck).map(b => { const v = b.verts(), q = [0, 1, 2].flatMap(k => [Math.min(...v.map(p => p[k])), Math.max(...v.map(p => p[k]))]); if (b.faces[0].sh === 'common/clip') q[0] += 30 /* the foot of a slope */; return q })
  for (const p of h.props) { const b = p.solid ? furnitureBox(p) : null; if (b) box.push(b) }
  box.push(...h.edges ?? [])
  const pit = pitOf(o); for (let f = pit ? -1 : 0; f < Math.max(...U.map(u => u.fl)); f++) {
    const z = zOf(o, f), free = new Uint8Array(nx * ny), ci = (v: number) => Math.round((v - x0) / S), cj = (v: number) => Math.round((v - y0) / S)
    const fill = (b: number[], e: number, v: number) => { for (let j = Math.max(0, Math.ceil((b[2] - e - y0) / S)); j <= Math.min(ny - 1, Math.floor((b[3] + e - y0) / S)); j++) for (let i = Math.max(0, Math.ceil((b[0] - e - x0) / S)); i <= Math.min(nx - 1, Math.floor((b[1] + e - x0) / S)); i++) free[j * nx + i] = v }
    if (f < 0 && P.length) for (const r of P) fill([r[0], r[2], r[1], r[3]], 0, 1); else if (f <= 0) for (const u of f < 0 ? U.slice(0, 1) : U) fill([u.x - u.w / 2, u.x + u.w / 2, u.y - u.l / 2, u.y + u.l / 2], 0, 1); else for (const b of box) if (Math.abs(b[5] - z) < 1) fill(b, 0, 1)
    if (!f && pit) fill([pit.rect[0], pit.rect[2], pit.rect[1], pit.rect[3]], 0, 0)
    for (const u of U) if (f < u.fl) for (const d of [...h.gaps, ...h.doors]) if (f && Math.abs(d.size[0][2] - z) < 2) fill([Math.min(d.size[0][0], d.size[1][0]), Math.max(d.size[0][0], d.size[1][0]), Math.min(d.size[0][1], d.size[1][1]), Math.max(d.size[0][1], d.size[1][1])], 0, 1)
    for (const b of box) if (b[4] < z + 70 && b[5] > z + 19) fill(b, R, 0)
    // the grid is coarse: a line for men has to be really wide enough for the game as well
    const near = box.filter(b => b[4] < z + 70 && b[5] > z + 19), room = (x: number, y: number) => !near.some(b => x > b[0] - WIDE && x < b[1] + WIDE && y > b[2] - WIDE && y < b[3] + WIDE)
    const broad = (a: V3, b: V3) => { const k = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3); for (let i = 0; i <= k; i++) if (!room(a[0] + (b[0] - a[0]) * i / (k || 1), a[1] + (b[1] - a[1]) * i / (k || 1))) return false; return true }, line = (a: V3, b: V3) => Math.hypot(b[0] - a[0], b[1] - a[1]) <= 190 && broad(a, b)
    const at3 = (c: number): V3 => [x0 + c % nx * S, y0 + Math.floor(c / nx) * S, z]
    const N: V3[] = [], cell: number[] = [], put = (p: V3, r = 2) => { let c = -1, best = 1e9; const a = ci(p[0]), b = cj(p[1]); for (let i = a - r; i <= a + r; i++) for (let j = b - r; j <= b + r; j++) if (i >= 0 && j >= 0 && i < nx && j < ny && free[j * nx + i]) { const d = (i - a) ** 2 + (j - b) ** 2; if (d < best) { best = d; c = j * nx + i } } if (c >= 0) { N.push(p); cell.push(c) } return c >= 0 }
    const see = (a: number, b: number) => { const ax = a % nx, ay = Math.floor(a / nx), bx = b % nx, by = Math.floor(b / nx), k = Math.max(Math.abs(bx - ax), Math.abs(by - ay)); if (Math.hypot(bx - ax, by - ay) * S > FAR) return false; for (let i = 0; i <= k; i++) if (!free[Math.round(ay + (by - ay) * i / (k || 1)) * nx + Math.round(ax + (bx - ax) * i / (k || 1))]) return false; return true }
    // a point beside a cover would be left out of the map, and with it the only way through a narrow passage: the corner moves a little
    const C = h.covers.filter(c => Math.abs(c.o[2] - z) < 3).map(c => c.o), clear = (c: number) => { const p = at3(c); return C.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) >= 34) }
    const beside = (a: number, c: number, b: number) => { if (clear(c)) return c; let to = c, best = 1e9; const x = c % nx, y = Math.floor(c / nx); for (let i = Math.max(0, x - 13); i <= Math.min(nx - 1, x + 13); i++) for (let j = Math.max(0, y - 13); j <= Math.min(ny - 1, y + 13); j++) { const n = j * nx + i, d = Math.hypot(i - x, j - y); if (d < best && free[n] && clear(n) && see(a, n) && see(n, b) && broad(at3(a), at3(n)) && broad(at3(n), at3(b))) { best = d; to = n } } return to }
    const up: number[] = [], root = (i: number): number => up[i] === i ? i : up[i] = root(up[i]), join = (i: number) => { for (let j = 0; j < N.length; j++) if (j !== i && root(j) !== root(i) && see(cell[i], cell[j]) && (broad(N[i], N[j]) || !room(N[i][0], N[i][1]) || !room(N[j][0], N[j][1]))) up[root(j)] = root(i) }
    let doors = 0
    // first doors and stairs. Then what furniture parts off in the middle of a room, and every window to fight from: nobody is sent to a place without a way
    for (const [P, r] of [[h.nodes.filter(n => !h.fill.has(n)), 2], [[...h.fill], 0]] as [V3[], number][]) {
      for (const n of P) if (Math.abs(n[2] - z) < 3 && put(n, r)) { up.push(up.length); join(N.length - 1) }
      if (!r) { for (const c of h.covers) if (!c.out && Math.abs(c.o[2] - z) < 3 && !N.includes(c.o) && put(c.o)) { up.push(up.length); join(N.length - 1) } } else doors = N.length
      if (N.length < 2) continue; const closed = new Set<number>()
      for (let guard = 0; guard < 60; guard++) {
        const start = N.findIndex((_, i) => !closed.has(root(i))); if (start < 0) break; const me = root(start), from = new Int32Array(nx * ny).fill(-1), Q: number[] = [], goal = new Map<number, number>(); N.forEach((_, i) => { if (root(i) === me) { if (from[cell[i]] < 0) { from[cell[i]] = cell[i]; Q.push(cell[i]) } } else goal.set(cell[i], i) })
        let end = -1; for (let q = 0; q < Q.length && end < 0; q++) { const c = Q[q], x = c % nx; for (const [d, ok] of [[1, x < nx - 1], [-1, x > 0], [nx, true], [-nx, true]] as [number, boolean][]) { const n = c + d; if (!ok || n < 0 || n >= free.length || !free[n] || from[n] >= 0) continue; from[n] = c; if (goal.has(n)) { end = n; break } Q.push(n) } }
        if (end < 0) { closed.add(me); continue }
        const path = [end]; while (from[path[path.length - 1]] !== path[path.length - 1]) path.push(from[path[path.length - 1]]); let at = 0
        while (at < path.length - 1) { let k = path.length - 1; while (k > at + 1 && !(see(path[at], path[k]) && broad(at3(path[at]), at3(path[k])))) k--; if (k === at + 1) { k = path.length - 1; while (k > at + 1 && !see(path[at], path[k])) k-- } const from0 = path[at]; at = k; if (at < path.length - 1) { const c = path[at] = beside(from0, path[at], path[Math.min(path.length - 1, at + 8)]), p = at3(c); N.push(p); cell.push(c); up.push(up.length); out.push(p); join(N.length - 1) } }
        const e = goal.get(end)!; up[root(e)] = root(start); for (let i = N.length - 1; i >= 0 && i >= N.length - path.length; i--) if (out.includes(N[i])) up[root(i)] = root(start)
      }
    }
    // a part of the storey without a door or stairs of its own
    // an upper storey without stairs: nobody gets there
    if (!doors && f > 0) { lost.push(...[...h.fill, ...h.covers.filter(c => !c.out).map(c => c.o)].filter(n => Math.abs(n[2] - z) < 3)); continue }
    if (doors) {
      const ok = new Set(N.slice(0, doors).map((_, i) => root(i))), other = (c: V3) => Math.abs(c[2] - z) >= 3; N.forEach((n, i) => { if (!ok.has(root(i))) lost.push(n) })
      // the grid is coarse: from every cover a line has to lead on that is really wide enough for the game, otherwise a point is put before it
      const spots = new Set(h.covers.map(c => c.o)) /* another cover may be left out of the map */; for (const c of h.covers) {
        if (c.out || other(c.o) || lost.includes(c.o)) continue; if (!N.includes(c.o)) { lost.push(c.o); continue }
        const good = N.filter((n, i) => !spots.has(n) && ok.has(root(i)) && !lost.includes(n) && Math.hypot(n[0] - c.o[0], n[1] - c.o[1]) < 380 && room(n[0], n[1])); if (good.some(n => line(n, c.o))) continue
        let p: V3 | null = null; for (let r = 24; r <= 180 && !p; r += 12) for (let q = 0; q < 24 && !p; q++) { const w: V3 = [c.o[0] + Math.cos(q * Math.PI / 12) * r, c.o[1] + Math.sin(q * Math.PI / 12) * r, z]; if (line(w, c.o) && good.some(n => line(n, w))) p = w }
        if (p) { out.push(p); N.push(p); up.push(up.length); up[up.length - 1] = [...ok][0] } else lost.push(c.o)
      }
      // an open leaf cuts every line that crosses it, though a man can walk round its end: on both sides of a door a point beyond the end of the leaf
      for (const d of h.doors) {
        if (d.raw || other(d.mid)) continue; const len = Math.hypot(d.mid[0] - d.hinge[0], d.mid[1] - d.hinge[1]) * 2; if (len < 40) continue; const f = d.leaf * Math.PI / 180, nx1 = -Math.sin(f), ny1 = Math.cos(f)
        for (const e of [-1, 1]) { const a: V3 = [d.mid[0] + nx1 * e * 34, d.mid[1] + ny1 * e * 34, z]; let p: V3 | null = null
          for (const r of [22, 32]) for (const s of [0, 12, -12]) if (!p) { const w: V3 = [d.mid[0] + nx1 * e * (len + r) + ny1 * s, d.mid[1] + ny1 * e * (len + r) - nx1 * s, z], i = ci(w[0]), j = cj(w[1]); if (i >= 0 && j >= 0 && i < nx && j < ny && free[j * nx + i] && line(a, w) && C.every(q => Math.hypot(q[0] - w[0], q[1] - w[1]) >= 34)) p = w }
          if (p && !N.some(n => Math.hypot(n[0] - p![0], n[1] - p![1]) < 18)) { out.push(p); N.push(p); up.push(up.length); up[up.length - 1] = [...ok][0] } }
      }
    }
  }
  return { ways: out, lost }
}
