import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse, layOf, stairOf } from '../src/core/house.ts'
import * as E from '../src/core/planedit.ts'
import { stairParts } from '../src/core/plan.ts'
import type { PStair, Rect } from '../src/core/plan.ts'
import { houseNet } from '../src/core/ways.ts'
import { floorAt, hOf, ownHeights, zOf } from '../src/core/storey.ts'
import { winEff } from '../src/core/windows.ts'
import { CAULK } from '../src/core/mapfile.ts'
const mk = (d: Record<string, any> = {}) => { const o = newObj(newProject('x'), 'house', [0, 0, 0], 0, { w: 720, l: 640, fl: 3, stairs: true, rooms: 0, ...d }); return E.withPlan(o, E.fullPlan(o)) }
const ok = <T,>(v: T | [string, string]): T => { assert.ok(!Array.isArray(v), JSON.stringify(v)); return v as T }
const set = (o: any, st: PStair) => E.withPlan(o, { ...E.fullPlan(o), stair: st }), PL = new WeakMap<object, any[]>(), solid = (h: any, p: number[]) => { let L = PL.get(h); if (!L) PL.set(h, L = h.prims.map((b: any) => { const v = b.verts(); return { P: b.planes(), lo: [0, 1, 2].map(k => Math.min(...v.map((q: any) => q[k]))), hi: [0, 1, 2].map(k => Math.max(...v.map((q: any) => q[k]))) } })); return L!.some(b => p.every((c, k) => c > b.lo[k] && c < b.hi[k]) && b.P.every(([n, d]: any) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] < d - .01)) }
const LOST = (o => houseNet(o, buildHouse(o)).lost.length)(mk())
const bad = (o: any) => E.planIssues(o).filter(q => q.bad || q.room)

test('stairs of every shape stand anywhere, in every direction, and lead up', () => {
  for (const shape of [undefined, 'u', 'l'] as PStair['shape'][]) for (const flip of [false, true]) for (const s of [0, 1, 2, 3]) for (const mid of [[0, 0], [0, 900]]) {
    let o = mk(); const q = E.stairAt(o, { s, a: 0, run: 11, ...(shape ? { shape } : {}), ...(flip ? { flip } : {}) }, mid[0], mid[1]); o = set(o, q); const tag = JSON.stringify([shape, flip, s, mid, q]); assert.deepEqual(bad(o), [], tag)
    const st = stairOf(o)!, h = buildHouse(o, false), P = stairParts(st, 360, 320, 12); for (let f = 0; f < 2; f++) {
      const z = zOf(o, f), H = hOf(o, f), n = h.nodes.filter(n => n[2] > z + 5 && n[2] < z + H - 5); assert.ok(n.length >= 1, tag)
      // walking along the middle of the steps: ground under the feet, nothing in front of the head
      let last = z, steps = 0; for (let i = 0; i + 1 < P.lane.length; i++) { const [a, b] = [P.lane[i], P.lane[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let k = .37; k <= d - .3; k += 1.9) { const x = a[0] + (b[0] - a[0]) * k / d, y = a[1] + (b[1] - a[1]) * k / d; let g = Math.max(z, last - 1.4); while (solid(h, [x, y, g + .5])) g += 1; if (g < last && !solid(h, [x, y, g - .6])) assert.fail(`${tag} ${f} hole at ${x},${y},${g}`); assert.ok(g - last < 18 && g >= last - 1.5, `${tag} ${f} jump ${last} ${g}`); if (g > last + 1) steps++; last = g; for (const e of [24, 50, 70]) assert.ok(!solid(h, [x, y, g + e]), `${tag} ${f} head at ${x},${y},${g}+${e}`) } }
      assert.ok(Math.abs(last - z - H) < 2, `${tag} top ${last}`); assert.ok(steps > 8) }
    // the opening above is free of floor
    for (const r of P.body) assert.ok(!layOf(o).floors[1].strips.some(w => w.x0 < r[2] - 1 && w.x1 > r[0] + 1 && w.y0 < r[3] - 1 && w.y1 > r[1] + 1), tag)
    const net = houseNet(o, buildHouse(o)); assert.ok(net.lost.length <= LOST + 1, `${tag} lost ${net.lost.length} ${LOST}`)
  }
})
test('walls right beside the stairs go with them', () => {
  for (const shape of [undefined, 'u', 'l'] as PStair['shape'][]) for (const flip of [false, true]) {
    let o = mk(); o = set(o, ok(E.shapeStair(set(o, E.stairAt(o, { s: 2, a: 0, run: 11, ...(shape ? { shape } : {}), ...(flip ? { flip } : {}) }, 0, 0)), { wl: true, wr: true, wb: true }))); const tag = JSON.stringify(stairOf(o)); assert.deepEqual(bad(o), [], tag)
    const L = layOf(o), own = (f: number) => L.floors[f].strips.filter(w => w.wall.own), B = stairParts(stairOf(o)!, 360, 320, 12).body; assert.ok(own(0).length >= 3, tag); assert.equal(own(2).length, 0)
    const touch = own(0).filter(w => B.some(r => Math.abs(w.x0 - r[2]) < 2.1 || Math.abs(w.x1 - r[0]) < 2.1 || Math.abs(w.y0 - r[3]) < .1 || Math.abs(w.y1 - r[1]) < .1)); assert.equal(touch.length, own(0).length, tag)
    const net = houseNet(o, buildHouse(o)); assert.ok(net.lost.length <= LOST + 1, `${tag} lost ${net.lost.length} ${LOST}`)
    const t = E.turnStair(o); if (!Array.isArray(t)) { const q = E.withPlan(o, t); assert.deepEqual(bad(q), []); assert.ok(layOf(q).floors[0].strips.some(w => w.wall.own)) }
  }
})
test('a wall drawn beside free standing stairs is flush with them', () => {
  let o = mk(); o = set(o, E.stairAt(o, { s: 2, a: 0, run: 11 }, 0, 0)); const r = stairParts(stairOf(o)!, 360, 320, 12).body[0] as Rect, w = ok(E.addWall(o, 0, 'x', r[1] - 11, r[0], r[2])); assert.equal(w.plan.floors[0].walls.at(-1)!.c, r[1] - 4)
  assert.ok(Array.isArray(E.addWall(o, 0, 'y', (r[0] + r[2]) / 2, -300, 300)))
})
test('every storey has its own height', () => {
  const o = mk({ fl: 4, fh0: 176, fh1: 144, fh2: 200, fh3: 160 }); assert.deepEqual([0, 1, 2, 3, 4].map(f => zOf(o, f)), [0, 176, 320, 520, 680]); for (let f = 0; f < 4; f++) { assert.equal(floorAt(o, zOf(o, f)), f); assert.equal(floorAt(o, zOf(o, f + 1) - 1), f) }
  const h = buildHouse(o); for (let f = 0; f < 4; f++) assert.ok(h.nodes.some(q => Math.abs(q[2] - zOf(o, f)) < 1)); assert.deepEqual(ownHeights({ fl: 4, fh1: 144 }, { fh1: 160 }), { fh1: 160, fh2: 144, fh3: 144 })
})
test('rooms that are not made inside', () => {
  let o = mk({ fl: 2, fin: 'y', rich: 'y', wst: 'fr' }); o = E.withPlan(o, ok(E.addWall(o, 1, 'y', -120, -320, 320)).plan); const a = ok(E.addWall(o, 1, 'y', 120, -320, 180)); o = E.withPlan(o, a.plan); const x = o.d.plan.floors[1].walls, h1 = ok(E.addHole(o, 1, x[0].id, 0, 56)); o = E.withPlan(o, h1.plan); const h2 = ok(E.addHole(o, 1, x[1].id, 0, 56)); o = E.withPlan(o, h2.plan)
  const R = layOf(o).floors[1].regions; assert.ok(R.length > 1); const r = R.find(r => E.canShut(o, 1, r))!; assert.ok(r); const q = E.withPlan(o, E.setRoom(o, 1, (r.best[0] + r.best[2]) / 2, (r.best[1] + r.best[3]) / 2, { shut: true, use: 'bedroom' })), h = buildHouse(q), F = layOf(q).floors[1], S = F.regions.find(r => r.set.shut)!, z = zOf(q, 1), inS = (p: number[]) => p[2] > z - 4 && p[2] < z + 130 && F.at(p[0], p[1]) === S
  assert.ok(S); assert.ok(!h.nodes.some(inS)); assert.ok(!h.props.some(p => inS(p.p))); assert.ok(!h.lights.some(p => inS(p.p))); assert.ok(!h.covers.some(c => inS(c.o)))
  const W = h.wins.filter(w => w.key.split('-')[1] === '1'), dark = W.filter(w => winEff(q, w).pane === 'curtain'); assert.ok(dark.length); assert.ok(dark.length < W.length); assert.deepEqual(bad(q), [])
  // the ceiling below is whole
  const top = h.prims.filter(b => b.verts().some(v => Math.abs(v[2] - z + 10) < .1) && b.verts().some(v => Math.abs(v[2] - z) < .1)); for (const c of S.cells) assert.ok(top.some(b => { const v = b.verts(), m = [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2]; return Math.min(...v.map(p => p[0])) < m[0] && Math.max(...v.map(p => p[0])) > m[0] && Math.min(...v.map(p => p[1])) < m[1] && Math.max(...v.map(p => p[1])) > m[1] && b.faces.some(f => f.sh !== CAULK) })) 
  const st = layOf(o).floors[1].regions.find(r => !E.canShut(o, 1, r))!; assert.ok(st); const y = E.withPlan(o, E.onlyRoom(o, 1, st.best[0] + 5, st.best[1] + 5).plan); assert.ok(layOf(y).floors[1].regions.filter(r => !r.set.shut).length < R.length); assert.deepEqual(bad(y), [])
  assert.ok(!layOf(E.withPlan(y, E.onlyRoom(y, 1, 0, 0, false).plan)).floors[1].regions.some(r => r.set.shut))
})
