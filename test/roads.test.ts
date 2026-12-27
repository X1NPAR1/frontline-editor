import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { Ground, roadPatches } from '../src/core/world.ts'
import { ROADS, WALKS, roadLook, roadUV } from '../src/core/roadtex.ts'
import { RISE, walkOf } from '../src/core/walks.ts'
const town = () => { const p = newProject('t', 65), a = newObj(p, 'road', [-1000, 0, 0], 0, { line: 'kerbroad', w: 240, walk: 64, bend: 0, pts: [[0, 0], [2000, 0]] }), b = newObj(p, 'road', [0, 0, 0], 0, { line: 'dirtroad', w: 200, bend: 0, pts: [[0, 0], [0, 900]] }); p.objs.push(a, b); return { p, a, b } }
test('the picture of every look runs along the road and spans it once', () => {
  assert.equal(new Set(ROADS.map(q => q.sh)).size, ROADS.length); for (const q of ROADS) {
    const W = 220, A = roadUV(q, 0, -1, W), B = roadUV(q, 0, 1, W), C = roadUV(q, 300, -1, W), al = q.a === 'u' ? 0 : 1, ac = 1 - al
    assert.equal(A[al], B[al], q.sh); assert.equal(A[ac], C[ac], q.sh); assert.ok(C[al] > A[al], q.sh)
    if (q.fit) { if (q.half === undefined) { assert.ok(Math.abs(A[ac]) < .01 && Math.abs(B[ac] - 1) < .01, q.sh) } else { assert.equal(A[ac], B[ac]); assert.ok(Math.abs(A[ac] - q.half) < .01, q.sh) } }
  }
  assert.equal(roadLook('normandy/ground/dirt@road_normndy1').a, 'v'); assert.equal(roadLook('normandy/ground/dirt@road_normndy1', true).a, 'u'); assert.equal(roadLook('x/y/dirt_clampy@unknown').a, 'u')
})
test('a pavement is raised, opens at a side road and at a house, and things stand on it', () => {
  const { p, a, b } = town(), g = new Ground(p); assert.equal(walkOf(a), 64); assert.equal(walkOf(b), 0)
  assert.ok(g.at(-500, 150) - g.bare(-500, 150) >= RISE); assert.ok(g.at(-500, -150) > g.bare(-500, -150)); assert.equal(g.at(-500, 0), g.bare(-500, 0)); assert.equal(g.at(0, 150), g.bare(0, 150), 'open for the side road'); assert.ok(g.at(0, -150) > g.bare(0, -150), 'closed on the other side')
  assert.ok(g.at(112, 150) > g.bare(112, 150) && g.at(-112, 150) > g.bare(-112, 150), 'the gap is as wide as the road'); assert.equal(g.walks.length, 3)
  p.objs.push(newObj(p, 'house', [600, 300, 0], 0, { w: 320, l: 320 })); assert.equal(new Ground(p).at(600, 170), new Ground(p).bare(600, 170), 'no pavement in a house')
  a.d.wside = 'left'; const l = new Ground(p); assert.ok(l.at(-500, 150) > l.bare(-500, 150) && l.at(-500, -150) === l.bare(-500, -150))
})
test('every patch of a pavement looks outwards and has a known picture', () => {
  const { p, a } = town(), g = new Ground(p), P = roadPatches(a, g, p.objs); for (const w of WALKS) { a.d.wtex = w.sh; assert.ok(roadPatches(a, g, p.objs).some(q => q.sh === w.sh)) }
  for (const q of P) { assert.ok(q.rows.length > 1 && q.rows.length < 14); for (const r of q.rows) for (const v of r) assert.ok(v.every(Number.isFinite)) }
})
test('rows never cross inside a sharp corner', () => {
  const p = newProject('t', 65), a = newObj(p, 'road', [-800, -800, 0], 0, { line: 'kerbroad', w: 240, walk: 64, bend: 0, pts: [[0, 0], [900, 0], [900, 900]] }); p.objs.push(a); const g = new Ground(p); assert.equal(g.walks.length, 2)
  for (const r of g.walks) for (let i = 1; i < r.rows.length; i++) { const A = r.rows[i - 1], B = r.rows[i], d = (k: 'a' | 'b') => [B[k][0] - A[k][0], B[k][1] - A[k][1]], u = d('a'), v = d('b'); assert.ok(u[0] * v[0] + u[1] * v[1] >= 0) }
  const c = g.walks.find(r => r.side === 1)!.rows.map(r => r.a); assert.ok(c.some(q => Math.hypot(q[0] - (100 - 119), q[1] - (-800 + 119)) < 1), 'the kerb runs into the corner')
  assert.equal(g.at(40, -700), g.bare(40, -700), 'the roadway stays free')
})
test('two roads that end at each other share their last edge, straight or bent, whatever the angle and width', () => {
  for (const [turn, bend, wb, dx, line] of [[0, 0, 200, 30, 'dirtroad'], [25, 100, 200, 20, 'dirtroad'], [50, 0, 260, 0, 'dirtroad'], [-70, 100, 200, 40, 'dirtroad'], [35, 100, 240, 10, 'kerbroad']] as const) {
    const p = newProject('t', 65), r = turn * Math.PI / 180, a = newObj(p, 'road', [-1000, 0, 0], 0, { line, w: line === 'kerbroad' ? 240 : 200, bend: 0, pts: [[0, 0], [1000, 0]] }), b = newObj(p, 'road', [dx, 12, 0], 0, { line, w: wb, bend, pts: [[0, 0], [500 * Math.cos(r), 500 * Math.sin(r)], [1000 * Math.cos(r) + 60, 1000 * Math.sin(r)]] }); p.objs.push(a, b); const g = new Ground(p)
    const A = roadPatches(a, g, p.objs).filter(q => !/sidewalk|curb/.test(q.sh)), B = roadPatches(b, g, p.objs), pts = B.flatMap(q => q.rows.flat()), rows = A.flatMap(q => q.rows), far = rows.reduce((m, q) => Math.max(...q.map(v => v[0])) > Math.max(...m.map(v => v[0])) ? q : m)
    for (const e of [far[0], far[far.length - 1]]) assert.ok(Math.min(...pts.map(v => Math.hypot(v[0] - e[0], v[1] - e[1]))) < 1, `${turn} ${line}`)
  }
})
test('the picture runs on over a joint, also when the second road was drawn towards the first', () => {
  for (const back of [false, true]) {
    const p = newProject('t', 65), pts = [[0, 0], [500, 60], [1000, 300]], a = newObj(p, 'road', [-1000, 0, 0], 0, { line: 'dirtroad', w: 200, bend: 0, pts: [[0, 0], [1000, 0]] }), b = newObj(p, 'road', [0, 0, 0], 0, { line: 'dirtroad', w: 200, bend: 100, pts: back ? [...pts].reverse() : pts }); p.objs.push(a, b); const g = new Ground(p)
    const V = (o: any) => roadPatches(o, g, p.objs).flatMap(q => q.rows.flat()); let n = 0; for (const v of V(a)) for (const w of V(b)) if (Math.hypot(v[0] - w[0], v[1] - w[1]) < .5) { n++; assert.ok(Math.abs(v[3] - w[3]) < .02 && Math.abs(v[4] - w[4]) < .02, `${back} ${v} ${w}`) } assert.ok(n >= 4, String(n))
  }
})
