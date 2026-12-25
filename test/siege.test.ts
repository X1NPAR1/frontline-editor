import test from 'node:test'
import assert from 'node:assert/strict'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { expand } from '../src/core/extra.ts'
import { FLOORSIDES, brushSquares, caulkFloors, squaresAt } from '../src/core/groundcut.ts'
import { buildHouse } from '../src/core/house.ts'
import { box } from '../src/core/mapfile.ts'
import { slotsOf } from '../src/core/owned.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { fillInside, hideInside } from '../src/core/seal.ts'
import { FULL, room, solids } from '../src/core/swing.ts'
import { Ground, terrainPatches } from '../src/core/world.ts'

test('a defence starts by an event, a zone or the end of another event', () => {
  const p = newProject(), S = (d: any) => { const o = newObj(p, 'siege', [0, 0, 0], 0, d); p.objs.push(o); return o.id }, e = newEvent(p, 'start', {}, 'tank'); p.events.push(e); const z = newObj(p, 'zone', [0, 0, 0], 0); p.objs.push(z)
  const a = S({ start: 'event' }), b = S({ start: 'begin', delay: 4 }), c = S({ start: 'after', after: e.id }), d = S({ start: 'enter', zone: z.id }), E = expand(p).events, of = (i: string) => E.find(q => q.id === i + '_run')
  assert.equal(of(a), undefined); assert.equal(of(b)!.delay, 4); assert.deepEqual(of(c)!.host, { o: e.id, k: 'end' }); assert.equal(of(d)!.on.a.z, z.id); assert.equal(of(d)!.acts[0].a.o, d)
})
test('only a place that can be taken has a moment for losing it', () => { const p = newProject(), k = (d: any) => slotsOf(newObj(p, 'siege', [0, 0, 0], 0, d)).map(s => s.k); assert.deepEqual(k({ goal: 'place', take: 20 }), ['go', 'won', 'lost']); assert.deepEqual(k({ goal: 'player' }), ['go', 'won']); assert.deepEqual(k({ goal: 'place', take: 0 }), ['go', 'won']) })
test('a door stops before the wall beside it', () => {
  const d = { tg: 'x', hinge: [0, 0, 0] as any, mid: [24, 0, 0] as any, leaf: 0 }; assert.equal(room(solids([]), d, 1), FULL)
  const wall = solids([box(-60, 30, 0, 60, 38, 128, 'a')]), l = room(wall, d, 1); assert.ok(l > 20 && l < 42, String(l)); assert.equal(room(wall, d, -1), FULL)
  assert.equal(room(solids([box(-60, 30, 0, 60, 38, 128, 'common/trigger')]), d, 1), FULL); assert.equal(room(solids([box(-20, 4, 0, -12, 60, 128, 'a')]), d, 1), FULL)
})
test('a large painted area on hills stays within what the game can hold', () => {
  const p = newProject('t', 97), T = p.terrain; for (let j = 0; j < T.n; j++) for (let i = 0; i < T.n; i++) T.h[j * T.n + i] = Math.sin(i / 3) * 90 + Math.cos(j / 4) * 120; T.cut = brushSquares(T, 0, 0, 5200, false)!; assert.ok(T.cut.length > 14000)
  const P = terrainPatches(p, new Ground(p)).filter(q => q.sh === 'common/caulk'), B = caulkFloors(P, (x, y) => Math.hypot(x, y)); assert.ok(B.length > 50); assert.ok(B.reduce((n, b) => n + b.faces.length, 0) <= FLOORSIDES * 1.35); for (const b of B) assert.ok(b.verts().length >= 6)
  const flat = newProject('t', 41); assert.deepEqual([...squaresAt(flat.terrain, 0, 0, 300)].sort((a, b) => a - b), brushSquares(flat.terrain, 0, 0, 300, false))
})
test('the inside of a building for show is filled, nothing sticks out', () => {
  const p = newProject(); for (const id of ['us_cottage', 'us_hotel', 'de_farm']) { const o = newObj(p, 'house', [0, 0, 0], 0, { ...PRESET_HOUSES.find(h => h.id === id)!.d, noin: true }), q = hideInside(buildHouse(o).prims), F = fillInside(q.prims, q.sees); assert.ok(F.length > 3, id); for (const b of F) for (const v of b.verts()) assert.ok(!q.sees(v.map((c, k) => c + (k < 2 ? -Math.sign(c) * .5 : .5)) as any), `${id} ${v}`) }
})
