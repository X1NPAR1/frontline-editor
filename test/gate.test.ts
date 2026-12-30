import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { gateFor, gateHalf, gateLook, gateParts, openWalls, settle, wallParts } from '../src/core/gate.ts'
import { carryHoles, breach, holeShape } from '../src/core/breach.ts'
import { coversIn } from '../src/core/covers.ts'
import { facesIn, ink, inked, side, under, wash } from '../src/core/facepick.ts'
import { buildHouse } from '../src/core/house.ts'
import { Brush, Xf, box, caulked } from '../src/core/mapfile.ts'
import type { V3 } from '../src/core/mapfile.ts'
import { Ground, linePts, wallBrushes } from '../src/core/world.ts'
import { LINES, type Obj } from '../src/core/schema.ts'
const map = (d: any, at: [number, number], g: any = {}) => { const p = newProject('t', 65); p.objs = []; const w = newObj(p, 'wall', [0, 0, 0], 0, { line: 'concrete', h: 128, ...d }), q = settle(newObj(p, 'gate', [at[0], at[1], 0], 0, g), [w]); p.objs.push(w, q); return { p, w, q } }
const inside = (b: Brush, p: V3) => b.planes().every(([n, d]) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] < d - .01)
const DEPS = { model: () => null, building: () => null } as any
test('a gateway sits in the wall and the wall makes room for it', () => {
  const { p, w, q } = map({ pts: [[-600, 0], [600, 0]] }, [50, 30]); assert.deepEqual(q.p, [50, 0, 0]); assert.equal(q.yaw, 270); assert.equal(q.d.host, w.id)
  const g = new Ground(p), P = wallParts(w, p.objs), B = P.flatMap(o => wallBrushes(o, g)) as Brush[]; assert.equal(P.length, 2); for (let x = -110; x <= 110; x += 10) for (const z of [20, 70, 120]) assert.ok(!B.some(b => inside(b, [50 + x, 0, z])), `${x} ${z}`)
  assert.ok(B.some(b => inside(b, [50 - gateHalf(q) - 10, 0, 60]))); assert.ok(openWalls(p.objs).filter(o => o.t === 'wall').every(o => o.id === w.id)); assert.equal(wallParts(w, [w])[0], w)
})
test('it works in a slanted, a closed and a curved wall', () => {
  for (const d of [{ pts: [[-500, -300], [500, 300]] }, { pts: [[-500, 0], [500, 0], [500, 700], [-500, 700]], closed: true }, { pts: [[-600, 0], [0, 260], [600, 0]], bend: 100 }]) {
    const { p, w, q } = map(d, [0, d.bend ? 250 : 0]), len = (o: Obj) => { const L = linePts(o); let s = 0; const R = o.d.closed ? [...L, L[0]] : L; for (let i = 1; i < R.length; i++) s += Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]); return s }
    assert.equal(q.d.host, w.id); const P = wallParts(w, p.objs); assert.notEqual(P[0], w); assert.ok(Math.abs(len(w) - P.reduce((s, o) => s + len(o), 0) - 2 * (gateHalf(q) - 2)) < 6, String(P.length))
    for (const o of P) for (const v of linePts(o)) assert.ok(Math.hypot(v[0] - q.p[0], v[1] - q.p[1]) > gateHalf(q) - 12)
  }
})
test('the way through is free under every kind of top, and the leaves fill it', () => {
  for (const crown of ['gable', 'flat', 'open']) for (const w of [96, 224, 320]) { const { p, q } = map({ pts: [[-600, 0], [600, 0]] }, [0, 0], { crown, w, dkind: 'locked' }), r = gateParts(q, gateLook(q, p.objs)); for (let y = -w / 2 + 4; y < w / 2; y += 8) for (let z = 4; z < 150; z += 12) assert.ok(!r.prims.some(b => inside(b, [0, y, z])), `${crown} ${w} ${y} ${z}`)
    assert.equal(r.doors.length, 2); assert.ok(r.doors.every(d => d.prims[0].verts().length === 8)); assert.ok(r.prims.every(b => b.verts().length >= 6)) }
  const { p, q } = map({ pts: [[-600, 0], [600, 0]] }, [0, 0], { dkind: 'none' }); assert.equal(gateParts(q, gateLook(q, p.objs)).doors.length, 0); const tops = gateParts(q, gateLook(q, p.objs)).prims.flatMap(b => b.verts()), peak = Math.max(...tops.map(v => v[2])); assert.ok(tops.filter(v => v[2] > peak - 1).every(v => Math.abs(v[1]) < 7), 'pointed')
})
test('it goes with its wall and stays on it when the wall is drawn anew', () => {
  const { p, w, q } = map({ pts: [[-600, 0], [600, 0]] }, [100, 0]); const a = carryHoles(p.objs, [{ ...w, p: [0, 300, 0] }, q])[1]; assert.deepEqual(a.p, [100, 300, 0])
  const b = carryHoles(p.objs, [{ ...w, d: { ...w.d, pts: [[-600, 200], [600, 200]] } }, q])[1]; assert.deepEqual(b.p, [100, 200, 0])
})
test('it takes the look of its wall unless it has its own, and the wall its own texture', () => {
  const { p, w, q } = map({ pts: [[-600, 0], [600, 0]], tex: 'a/own' }, [0, 0]); assert.equal(gateLook(q, p.objs).side, 'a/own'); q.d.tex = 'b/other'; assert.equal(gateLook(q, p.objs).side, 'b/other'); assert.ok((wallBrushes(w, new Ground(p)) as Brush[]).every(b => b.faces.some(f => f.sh === 'a/own')))
})
test('men stand behind the pillars and nobody in the way', () => {
  const { p, w, q } = map({ pts: [[-600, 0], [600, 0]] }, [0, 0]), g = new Ground(p), C = p.objs.flatMap(o => coversIn(o, p.objs, g, DEPS)); void w; assert.equal(coversIn(q, p.objs, g, DEPS).length, 4); assert.ok(C.every(c => Math.abs(c.o[0]) > 112))
  // the opening lies on the side he leans to
  for (const c of coversIn(q, p.objs, g, DEPS)) { const a = c.yaw * Math.PI / 180, left = [-Math.sin(a), Math.cos(a)], to = -c.o[0] * left[0] - c.o[1] * left[1]; assert.equal(to > 0, /left/.test(c.cls)) }
})
test('a hole in a slanted and in a flat roof', () => {
  for (const [yaw, pitch] of [[90, -51.34], [30, -30], [0, -90]]) { const at: V3 = [40, 30, 260], X = new Xf(yaw, at, pitch), slab = box(-8, -200, -200, 0, 200, 200, 'a/roof').moved(X), below = box(-300, -200, -200, -140, 200, 200, 'a/floor').moved(X), p = newProject('t', 65), o = newObj(p, 'brk', at, yaw, { pitch, depth: 24, pts: holeShape('rough', 112, 96) })
    const n = X.vec([1, 0, 0]); assert.ok(n[2] > .4); const r = breach([slab, below], o, at, () => 0, [{ p: [40, 30, 250], r: 40 }] as any); assert.ok(r.pieces.length > 4); assert.ok(r.prims.includes(below)); assert.ok(r.hit); const mid = X.pt([-4, 0, 0]); assert.ok(!(r.prims as Brush[]).some(b => inside(b, mid)), 'open'); assert.ok(r.pieces.some(q => q.prims.some(b => inside(b as Brush, X.pt([-4, 3, 3]))))) }
})
test('one click takes a whole side of a house and gives it back', () => {
  const p = newProject('t', 65), h = newObj(p, 'house', [0, 0, 0], 0, { w: 384, l: 320, fl: 2 }), B = buildHouse(h).prims, F = facesIn(B), out = F.filter(f => f.n[1] < -.99).sort((a, b) => a.d - b.d).at(-1)!; void out
  const big = F.filter(f => f.n[0] > .99).sort((a, b) => b.v.length - a.v.length || b.d - a.d)[0], S = side(F, under(F, big.c, big.n)); assert.ok(S.includes(big)); assert.ok(S.length > 1); assert.ok(S.every(f => Math.abs(f.d - big.d) < .7))
  const M = ink([], S); assert.ok(S.every(f => inked(F, M).includes(f))); const n = (l: any[]) => l.flatMap(b => b.faces ?? []).filter((f: any) => f.sh === 'common/caulk').length; assert.ok(n(caulked(B, M)) >= n(B) + S.length); assert.equal(inked(F, wash(M, S)).filter(f => S.includes(f)).length, 0); assert.equal(ink(M, S).length, M.length)
})
test('wire fences stand on their ground, take gates and give no cover', () => {
  for (const line of Object.keys(LINES).filter(k => LINES[k].net)) for (const d of [{ pts: [[-600, 0], [600, 0]] }, { pts: [[-600, 0], [0, 200], [600, 0]], bend: 100 }, { pts: [[-500, 0], [500, 0], [500, 700], [-500, 700]], closed: true }]) {
    const { p, w, q } = map({ line, h: 100, ...d }, [0, (d as any).bend ? 190 : 0]), g = new Ground(p), B = wallParts(w, p.objs).flatMap(o => wallBrushes(o, g)) as Brush[]; assert.ok(B.length > 6); assert.ok(B.every(b => b.verts().length === 8 && (LINES[line].made && b.faces.every(f => f.sh === 'common/clip') || b.faces.some(f => !f.sh.startsWith('common/'))))); assert.ok(B.every(b => b.verts().every(v => v[2] < 110 && v[2] > -40)))
    assert.equal(q.d.slim, true); assert.equal(p.objs.flatMap(o => coversIn(o, p.objs, g, DEPS)).length, 0); assert.ok(gateParts(q, gateLook(q, p.objs)).prims.length === 2) }
  // moved to a stone wall it gets its pillars back
  const { p, q } = map({ line: 'camp', pts: [[-600, 0], [600, 0]] }, [0, 0]), s = newObj(p, 'wall', [0, 900, 0], 0, { line: 'stone', h: 60, pts: [[-600, 0], [600, 0]] }); assert.ok(!settle({ ...q, p: [0, 900, 0] }, [...p.objs, s]).d.slim)
})
test('the iron gate is highest where its leaves meet, as in Dawnville; every gate of the game has two leaves', () => {
  for (const gtype of ['iron', 'spear', 'wood', 'camp', 'mesh']) { const { p, q } = map({ pts: [[-600, 0], [600, 0]] }, [0, 0], { gtype }), D = gateParts(q, gateLook(q, p.objs)).doors; assert.equal(D.length, 2); for (const d of D) for (const b of d.prims) for (const v of b.verts()) assert.ok(Math.abs(v[1]) <= 112 && v[2] > 0 && v[2] <= 152, gtype)
    if (gtype === 'iron') { const f = D[0].prims[0].faces.find(f => /rusty/.test(f.sh))!, w = map({ pts: [[-600, 0], [600, 0]] }, [0, 0], { gtype: 'wood' }), h = gateParts(w.q, gateLook(w.q, w.p.objs)).doors[0].prims[0].faces.find(f => /fence2/.test(f.sh))!; assert.notEqual(f.mir, h.mir) } }
})
test('only the gate: two leaves, no pillar, the wall ends right beside them', () => {
  const { p, w, q } = map({ pts: [[-600, 0], [600, 0]] }, [0, 0], { crown: 'none', w: 160 }), r = gateParts(q, gateLook(q, p.objs)); assert.equal(r.prims.length, 0); assert.equal(r.doors.length, 2)
  const B = wallParts(w, p.objs).flatMap(o => wallBrushes(o, new Ground(p))) as Brush[]; assert.ok(B.some(b => inside(b, [84, 0, 60]))); assert.ok(!B.some(b => inside(b, [78, 0, 60])))
  assert.equal(gateFor({ crown: 'none' }, w).h, 128); assert.equal(gateFor({ crown: 'open' }, w).h, undefined)
})
