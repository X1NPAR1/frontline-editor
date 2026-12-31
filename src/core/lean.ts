/** Keeps a map inside what the map compiler can take: it stops at 163840 sides of solid pieces, its own additions to turned pieces included. */
import { Brush, Patch, cross, dot, sub, uvVectors } from './mapfile.ts'
import type { Prim, PVert, V3 } from './mapfile.ts'
import type { WinSpot } from './windows.ts'

export const SIDES = 163840
/** sides the compiler makes of one piece. A turned one gets a box round it and planes for its slanting edges */
export function sidesOf(b: Brush, turn = 0): number {
  let ax = 0, skew = false, tilt = 0; const c = Math.cos(turn), s = Math.sin(turn)
  for (const [n] of b.planes()) { const x = n[0] * c - n[1] * s, y = n[0] * s + n[1] * c; if (Math.max(Math.abs(x), Math.abs(y), Math.abs(n[2])) > .99999) ax++; else { skew = true; if (Math.abs(n[2]) > .001) tilt++ } }
  return b.faces.length + Math.max(0, 6 - ax) + (skew ? 4 : 0) + Math.min(tilt, 4) * 1.5
}
export const sidesIn = (l: Prim[]): number => l.reduce((s, q) => s + (q instanceof Brush ? sidesOf(q) : 0), 0)
/** pieces with nothing on them that is ever seen. Only for a building nobody gets into */
export const bareOut = (l: Prim[]): Prim[] => l.filter(b => !(b instanceof Brush) || !b.faces.every(f => /^common\/caulk/.test(f.sh)))
/** the front of a building without its smallest parts: bars and sash in the windows, the sides of the casing, stones up the corners, teeth under the eaves */
export function plainer(l: Prim[], wins: WinSpot[]): Prim[] {
  const W = wins.map(w => { const a = w.yaw * Math.PI / 180; return { p: w.p, c: Math.cos(a), s: Math.sin(a), w: w.w / 2, h: w.h } })
  return l.filter(b => {
    if (!(b instanceof Brush) || b.smash || b.shut) return true; const v = b.verts(); if (!v.length) return true
    const sh = b.faces.find(f => !/^common\//.test(f.sh))?.sh ?? ''; if (!/\/trim\//.test(sh)) return true
    const z0 = Math.min(...v.map(q => q[2])), z1 = Math.max(...v.map(q => q[2])), m = [0, 1, 2].map(k => v.reduce((s, q) => s + q[k], 0) / v.length) as V3, d = [0, 1, 2].map(k => Math.max(...v.map(q => q[k])) - Math.min(...v.map(q => q[k])))
    if (Math.max(...d) <= 17) return false // teeth under the eaves
    for (const w of W) { const x = m[0] - w.p[0], y = m[1] - w.p[1], out = x * w.c + y * w.s, u = Math.abs(y * w.c - x * w.s); if (Math.abs(out) > 9 || u > w.w + 9 || z0 < w.p[2] - 1 || z1 > w.p[2] + w.h + 1) continue; return false }
    return !(Math.max(...d) < 40 && z1 - z0 < 30 && z1 - z0 > 6 && z0 > 20 && Math.min(d[0], d[1]) > 2 && /column1|bricktrim/.test(sh)) // stones up the corners
  })
}
/** thin pieces that lie on a wall and only show their front (panes, shutters, casings) become a drawn sheet: it looks the same and is nothing solid for the compiler */
export function sheets(l: Prim[], size: (sh: string) => [number, number]): Prim[] {
  return l.map(b => {
    if (!(b instanceof Brush) || b.smash || b.shut || b.faces.length !== 6) return b; const P = b.planes(), v = b.verts(), on = b.faces.map((f, i) => {
      if (/^(common|sky)\//.test(f.sh)) return null; const [n, d] = P[i]; if (Math.abs(n[2]) > .1) return null; const deep = d - Math.min(...v.map(q => dot(q, n))); return deep < 3.1 ? { f, n, d } : null
    }).filter(q => !!q); if (on.length !== 1) return b
    const { f, n, d } = on[0]!, w = v.filter(q => Math.abs(dot(q, n) - d) < .1); if (w.length !== 4) return b
    // the four corners as two rows, seen from the front
    const side: V3 = cross([0, 0, 1], n), S = [...w].sort((p, q) => p[2] - q[2]), low = S.slice(0, 2).sort((p, q) => dot(p, side) - dot(q, side)), high = S.slice(2).sort((p, q) => dot(p, side) - dot(q, side)); if (high[0][2] - low[1][2] < .5 || dot(low[1], side) - dot(low[0], side) < 1 || dot(high[1], side) - dot(high[0], side) < 1) return b
    const [U, V, ou, ov] = uvVectors(n, f.t), [sx, sy] = size(f.sh), pv = (q: V3): PVert => [q[0], q[1], q[2], (dot(q, U) + ou) / sx, (dot(q, V) + ov) / sy, 255, 255, 255, 255]
    let R = [low.map(pv), high.map(pv)]; const a = low[0], N = cross(sub(high[0], a), sub(low[1], a)); if (dot(N, n) < 0) R = [R[1], R[0]]; return new Patch(f.sh, R, 8)
  })
}
/** the compiler also keeps every straight line on which an edge of a drawn face lies, 65536 of them. Faces of sheets and ground do not count */
export const EDGES = 65536
export function edgeLines(l: Prim[]): string[] {
  const out: string[] = []; for (const b of l) if (b instanceof Brush) {
    const P = b.planes(), show = b.faces.map(f => !/^(common|sky)\//.test(f.sh)); if (!show.includes(true)) continue; const v = b.verts(), on = v.map(q => P.map(([n, d]) => Math.abs(dot(q, n) - d) < .1))
    // two corners on the same two faces are the ends of an edge
    for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) { let n = 0, seen = false; for (let k = 0; k < P.length; k++) if (on[i][k] && on[j][k]) { n++; if (show[k]) seen = true } if (n < 2 || !seen) continue
      let d = sub(v[j], v[i]); const w = Math.hypot(...d); if (w < .1) continue; d = d.map(x => x / w) as V3; const k = d.findIndex(x => Math.abs(x) > 1e-3); if (d[k] < 0) d = d.map(x => -x) as V3; const s = dot(v[i], d); out.push([...d.map(x => Math.round(x * 200)), ...v[i].map((x, q) => Math.round((x - d[q] * s) * 4))].join()) }
  } return out
}
/** and so many drawn faces in one open space, triangles of ground and sheets included. A map outdoors is one such space */
export const DRAWN = 131072
export const drawnIn = (l: Prim[]): number => l.reduce((s, q) => s + (q instanceof Brush ? q.faces.filter(f => !/^(common|sky)\//.test(f.sh)).length : (q.rows.length - 1) * (q.rows[0].length - 1) * 2), 0)
