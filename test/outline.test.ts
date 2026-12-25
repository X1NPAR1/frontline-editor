import assert from 'node:assert/strict'
import { test } from 'node:test'
import { newObj, newProject } from '../src/core/defaults.ts'
import { OUTLINES } from '../src/core/lines.ts'
import { Ground, ROADTEX, edgeBrushes, edgeLine, edgeModels, edgeOf, inLine } from '../src/core/world.ts'
const make = (i: number) => { const p = newProject(), H = (p.terrain.n - 1) * p.terrain.cell / 2 - 700, o = newObj(p, 'edge', [0, 0, 0], 0, { pts: OUTLINES[i][2].map(q => [q[0] * H, q[1] * H]), bend: OUTLINES[i][3], closed: true }); p.objs.push(o); return { p, o, g: new Ground(p) } }
test('every ready outline is closed without a gap for the player', () => {
  for (let i = 0; i < OUTLINES.length; i++) {
    const { p, o, g } = make(i), P = edgeLine(edgeOf(p)!), B = edgeBrushes(o, g).map(b => b.faces.map(f => { const [a, q, r] = f.p, u = [q[0] - a[0], q[1] - a[1], q[2] - a[2]], v = [r[0] - a[0], r[1] - a[1], r[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], c = b.verts().reduce((s, w) => [s[0] + w[0], s[1] + w[1], s[2] + w[2]], [0, 0, 0]).map(z => z / b.verts().length), d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2], s = n[0] * c[0] + n[1] * c[1] + n[2] * c[2] > d ? -1 : 1, l = Math.hypot(...n); return [n[0] * s / l, n[1] * s / l, n[2] * s / l, d * s / l] }))
    assert.ok(B.length > 3, OUTLINES[i][0]); let miss = 0, all = 0
    for (let k = 0; k + 1 < P.length; k++) { const l = Math.hypot(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1]); for (let s = 0; s < l; s += 24) { const x = P[k][0] + (P[k + 1][0] - P[k][0]) * s / l, y = P[k][1] + (P[k + 1][1] - P[k][1]) * s / l, z = g.at(x, y) + 40; all++; if (!B.some(F => F.every(f => f[0] * x + f[1] * y + f[2] * z <= f[3] + 14))) miss++ } }
    assert.equal(miss, 0, `${OUTLINES[i][0]} ${miss}/${all}`)
  }
})
test('the land rises outside only, and the trees stand outside', () => {
  const { p, o, g } = make(3), P = edgeLine(o), flat = new Ground({ ...p, objs: [] }); let up = 0
  for (let x = -2000; x <= 2000; x += 250) for (let y = -2000; y <= 2000; y += 250) { const d = g.at(x, y) - flat.at(x, y); if (inLine(x, y, P)) assert.ok(d < 25, `${x} ${y} ${d}`); else if (d > 50) up++ } assert.ok(up > 10)
  const T = edgeModels(o, g); assert.ok(T.length > 20); assert.ok(T.every(m => !inLine(m.p[0], m.p[1], P))); assert.equal(edgeModels({ ...o, d: { ...o.d, deco: 'none' } }, g).length, 0)
})
test('the last outline counts and a road look has names in both languages', () => { const { p } = make(0), o = newObj(p, 'edge', [0, 0, 0], 0, { pts: [[0, 0], [500, 0], [0, 500]], closed: true }); p.objs.push(o); assert.equal(edgeOf(p)!.id, o.id); assert.equal(new Set(ROADTEX.map(q => q[0])).size, ROADTEX.length); assert.ok(ROADTEX.every(q => q[1][0] && q[1][1])) })
