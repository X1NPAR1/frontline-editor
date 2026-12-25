import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { CAULK, SQ, brushSquares, followRim, goneWalls, moveSquares, rimPoints, sqAt, sqPos, sqSide } from '../src/core/groundcut.ts'
import { Ground, builtOn, edgeCards, edgeLine, edgeModels, farGround, inLine, plantModels, roadPatches, terrainPatches } from '../src/core/world.ts'
import type { Patch } from '../src/core/mapfile.ts'
import type { Terrain } from '../src/core/schema.ts'
const erase = (T: Terrain, f: (x: number, y: number) => boolean) => { const o: number[] = [], m = sqSide(T); for (let k = 0; k < m * m; k++) { const [x, y] = sqPos(T, k); if (f(x + SQ / 2, y + SQ / 2)) o.push(k) } return o }
const cells = (l: Patch[]) => l.flatMap(q => q.rows.slice(1).flatMap((r, i) => r.slice(1).map((v, j) => [(q.rows[i][j][0] + v[0]) / 2, (q.rows[i][j][1] + v[1]) / 2])))
const area = (l: Patch[], sh: string) => l.filter(q => q.sh === sh).reduce((s, q) => s + Math.abs(q.rows.at(-1)![0][0] - q.rows[0][0][0]) * Math.abs(q.rows[0].at(-1)![1] - q.rows[0][0][1]), 0)
test('erased ground is not there, in no layer, and no caulk takes its place', () => {
  const p = newProject('t', 41), T = p.terrain, n = T.n; T.paint.push('normandy/ground/x'); T.w.push(new Array(n * n).fill(120)); const all = area(terrainPatches(p, new Ground(p)), T.paint[0])
  T.gone = brushSquares(T, 200, 150, 420, false, 'gone'); T.cut = brushSquares(T, 200, 150, 700, false); const l = terrainPatches(p, new Ground(p))
  assert.equal(area(l, T.paint[0]), all - T.cut!.length * SQ * SQ); assert.equal(area(l, CAULK), (T.cut!.length - T.gone!.length) * SQ * SQ); assert.ok(cells(l).every(c => !T.gone!.includes(sqAt(T, c[0], c[1]))))
  assert.equal(brushSquares(T, 200, 150, 900, true, 'gone')!.length, 0); assert.equal(moveSquares(T, newProject('t', 65).terrain, 'gone')!.length, T.gone!.length)
})
test('roads, plants and the far land end where the ground ends', () => {
  const p = newProject('t', 65), T = p.terrain; T.gone = erase(T, x => x > 900); const g = new Ground(p), r = newObj(p, 'road', [0, 0, 0], 0, { pts: [[-2000, 0], [2500, 300]], w: 300 }), w = newObj(p, 'plants', [900, 900, 0], 0, { mix: 'meadow', w: 1200, l: 1200 })
  const R = cells(roadPatches(r, g, [r])); assert.ok(R.length > 20 && R.every(c => c[0] < 910)); assert.ok(R.some(c => c[0] > 780)); const P = plantModels(w, g, []); assert.ok(P.length > 20 && P.every(m => m.p[0] <= 900))
  const F = cells(farGround(p, g)); assert.ok(F.length && !F.some(c => c[0] > g.half + 700 && Math.abs(c[1]) < g.half)); assert.ok(F.some(c => c[0] < -g.half - 700))
})
test('nobody walks into nothing, but over a bridge', () => {
  const p = newProject('t', 41), T = p.terrain; T.gone = erase(T, x => Math.abs(x) < 256); const at = (l: ReturnType<typeof goneWalls>, x: number, y: number) => l.some(b => b.planes().every(([n, d]) => n[0] * x + n[1] * y + n[2] * 50 <= d + .001)), W = goneWalls(T, 0, 100, () => false)
  for (const y of [-1500, 0, 1500]) for (const x of [-248, 248]) assert.ok(at(W, x, y), `${x} ${y}`); assert.ok(!at(W, 264, 0) && !at(W, 0, 0)); assert.equal(W.length, 2)
  const b = newObj(p, 'block', [0, 0, 0], 0, { w: 700, l: 200, h: 16 }), B = goneWalls(T, 0, 100, builtOn([b])); assert.ok(!at(B, 248, 0) && at(B, 248, 300) && at(B, -248, -300))
})
test('the border has the shape of the ground', () => {
  const T = newProject('t', 65).terrain, H = (T.n - 1) * T.cell / 2 - 700; assert.deepEqual(rimPoints(T), [[-H, -H], [H, -H], [H, H], [-H, H]])
  for (const [f, lost] of [[(x: number, y: number) => Math.hypot(x, y) > 3000, .3], [(x: number, y: number) => x > 0 && y > 0, .3], [(x: number, y: number) => Math.abs(y - x * .4) > 700, .6], [(x: number, y: number) => x < -1500 && Math.abs(y) < 900, .3]] as [(x: number, y: number) => boolean, number][]) {
    const G = erase(T, f), S = new Set(G), P = rimPoints({ ...T, gone: G }), L = [...P, P[0]]; assert.ok(P.length > 3 && P.length <= 48); let on = 0
    for (let k = 0, m = sqSide(T); k < m * m; k++) { const [x, y] = sqPos(T, k), i = inLine(x + 32, y + 32, L); assert.ok(!i || !S.has(k), 'the border goes over nothing'); if (i) on++ } assert.ok(on > (sqSide(T) ** 2 - G.length) * (1 - lost) * .55, `${on} ${G.length}`)
    const p = newProject('t', 65); p.terrain.gone = G; const e = newObj(p, 'edge', [0, 0, 0], 0, { pts: P, bend: 0, closed: true, deco: 'both', thick: 'full', cards: ['hedge', 'leafy'] }), g = new Ground(p), M = edgeModels(e, g); assert.ok(M.length > 60 && M.every(m => !g.gone(m.p[0], m.p[1]) && !inLine(m.p[0], m.p[1], edgeLine(e)))); assert.ok(edgeCards(e, g).length > 20)
  }
  // a lake in the middle does not change the border
  assert.deepEqual(rimPoints({ ...T, gone: erase(T, (x, y) => Math.hypot(x, y) < 200) }).length, 4)
})
test('a border of the program goes along, one drawn by hand stays', () => {
  const p = newProject('t', 65), a = p.terrain, b = { ...a, gone: erase(a, (x, y) => x > 0 && y > 0) }, e = newObj(p, 'edge', [0, 0, 0], 0, { pts: rimPoints(a), bend: 0, closed: true }), h = newObj(p, 'edge', [0, 0, 0], 0, { pts: [[-900, -900], [900, -900], [0, 900]], bend: 0, closed: true })
  const [n, m] = followRim([e, h], a, b); assert.deepEqual(n.d.pts, rimPoints(b)); assert.equal(m, h); assert.deepEqual(followRim([n], b, a)[0].d.pts, rimPoints(a))
})
