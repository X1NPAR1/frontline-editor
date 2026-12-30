import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { partAt, splitWall, wallWay } from '../src/core/splitwall.ts'
import { Ground, linePts, worldPos } from '../src/core/world.ts'
import { wallBrushes } from '../src/core/world.ts'
import type { Obj, Project } from '../src/core/schema.ts'

const wall = (pts: number[][], d: any = {}) => { const p = newProject(), o = newObj(p, 'wall', [0, 0, 0], 0, { line: 'concrete', h: 128, pts, ...d }); p.objs.push(o); return { p, o } }
const total = (p: Project) => p.objs.filter(q => q.t === 'wall').reduce((s, q) => s + wallWay(q).S.at(-1)!, 0)

test('the part between two corners becomes a wall of its own, the rest keeps its place', () => {
  const { p, o } = wall([[0, 0], [400, 0], [400, 600], [0, 600]]); assert.deepEqual(partAt(o, 700), [400, 1000])
  const r = splitWall(p, o.id, 400, 1000)!, part = r.p.objs.find(q => q.id === r.id)!; assert.equal(r.p.objs.length, 3); assert.deepEqual(linePts(part), [[400, 0], [400, 600]]); assert.equal(total(r.p), 1400)
  assert.ok(r.p.objs.some(q => q.id === o.id)); assert.equal(new Set(r.p.objs.map(q => q.id)).size, 3); assert.ok(r.p.next > p.next); assert.equal(p.objs.length, 1)
})
test('a part at an end leaves one piece, a ring stays one piece, a part in the middle of a straight wall has no post', () => {
  const a = wall([[0, 0], [400, 0], [400, 600]]); assert.equal(splitWall(a.p, a.o.id, 0, 400)!.p.objs.length, 2)
  const b = wall([[0, 0], [400, 0], [400, 400], [0, 400]], { closed: true }), r = splitWall(b.p, b.o.id, 400, 800)!; assert.equal(r.p.objs.length, 2); assert.equal(total(r.p), 1600); assert.equal(linePts(r.p.objs.find(q => q.id === b.o.id)!).length, 4)
  const c = wall([[0, 0], [800, 0]]), s = splitWall(c.p, c.o.id, 300, 500)!, g = new Ground(s.p), n = (o: Obj) => wallBrushes(o, g).length; assert.equal(s.p.objs.length, 3); assert.deepEqual(s.p.objs.find(q => q.id === s.id)!.d.plain, [0, 1]); assert.ok(n(s.p.objs.find(q => q.id === s.id)!) <= 4)
  assert.equal(splitWall(c.p, c.o.id, 0, 800), null); assert.equal(splitWall(c.p, c.o.id, 100, 110), null)
})
test('broken places and hand set covers go with their piece', () => {
  const { p, o } = wall([[0, 0], [400, 0], [400, 600]], { cv: { own: [{ f: '1a', t: .25, cov: 'left' }, { f: '0b', t: .5, cov: 'right' }] } }), h = newObj(p, 'brk', [408, 300, 60], 0, { pre: true, host: o.id, pts: [[-50, -50], [50, -50], [0, 50]] }); p.objs.push(h)
  const r = splitWall(p, o.id, 400, 1000)!, part = r.p.objs.find(q => q.id === r.id)!, rest = r.p.objs.find(q => q.id === o.id)!; assert.equal(r.p.objs.find(q => q.id === h.id)!.d.host, r.id)
  assert.deepEqual(part.d.cv.own, [{ f: '0a', t: .25, cov: 'left' }]); assert.deepEqual(rest.d.cv.own, [{ f: '0b', t: .5, cov: 'right' }])
})
test('the earth of one wall stays the same when it is split', () => {
  for (const form of ['', 'round', 'square']) for (const bankside of ['left', 'right']) {
    const { p, o } = wall([[-900, -500], [-200, -500], [-200, 500], [700, 500]], { bankh: 128, bankside, bankw: 160, bankrun: 200, bankform: form }), a = new Ground(p), b = new Ground(splitWall(p, o.id, 700, 1700)!.p); let worst = 0, n = 0, at = ''
    for (let x = -1500; x <= 1300; x += 37) for (let y = -1100; y <= 1100; y += 37) { n++; const d = Math.abs(a.at(x, y) - b.at(x, y)); if (d > worst) { worst = d; at = `${x} ${y} ${a.at(x, y)} ${b.at(x, y)}` } }
    assert.ok(worst < (form ? 60 : 2), `${form} ${bankside} ${worst} ${at}`); void n
  }
})
test('a neighbour without earth lets the slope run out', () => {
  const { p, o } = wall([[-900, 0], [900, 0]], { bankh: 128, bankside: 'left', bankw: 160 }), r = splitWall(p, o.id, 700, 1100)!; r.p.objs.find(q => q.id === r.id)!.d = { ...r.p.objs.find(q => q.id === r.id)!.d, bankh: 0 }; const g = new Ground(r.p); assert.ok(g.at(0, 60) < 1); assert.ok(g.at(-210, 60) < 30, String(g.at(-210, 60))); assert.ok(g.at(-600, 60) > 120)
})
test('the earth behind a broken place opens, its sides are soft, and the hole keeps its height', () => {
  const { p, o } = wall([[-900, 0], [900, 0]], { bankh: 128, bankside: 'left', bankw: 160, bankrun: 200 }), h = newObj(p, 'brk', [0, -8, 60], 270, { pre: true, host: o.id, pts: [[-80, -56], [80, -56], [80, 60], [-80, 60]] }); assert.equal(h.d.soil, true); p.objs.push(h)
  const g = new Ground(p); assert.ok(g.at(0, 40) < 1); assert.ok(g.at(0, 200) < 1); assert.ok(g.at(400, 60) > 126); const L = [100, 130, 160, 190, 215].map(x => g.at(x, 60)); for (let i = 1; i < L.length; i++) assert.ok(L[i] > L[i - 1], L.join())
  assert.equal(worldPos(g, h)[2], 60); h.d.soilend = 'ramp'; const r = new Ground(p); assert.ok(r.at(0, 30) < 10); assert.ok(r.at(0, 150) > 40 && r.at(0, 150) < 80); let top = 0; for (let y = 24; y < 170; y += 8) { const z = r.at(0, y); assert.ok(z - top < 7.5, 'too steep'); top = z }
  h.d.soil = false; assert.ok(new Ground(p).at(0, 40) > 120)
})
test('a hole drawn from the side of the earth keeps its height too', () => {
  const { p, o } = wall([[-900, 0], [900, 0]], { bankh: 96, bankside: 'left', bankw: 160 }), h = newObj(p, 'brk', [0, 9, -30], 90, { pre: true, host: o.id, pts: [[-80, -50], [80, -50], [80, 60], [-80, 60]] }); p.objs.push(h); const z = worldPos(new Ground({ ...p, objs: [o, { ...h, d: { ...h.d, soil: false } }] }), h)[2]
  const g = new Ground(p); assert.equal(worldPos(g, h)[2], z); assert.ok(g.at(0, 60) < 30)
})
