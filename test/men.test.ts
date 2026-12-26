import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { zoneCovers } from '../src/core/covers.ts'
import { manHp } from '../src/core/schema.ts'
import { areaPosts } from '../src/core/posts.ts'
import { Ground, solidTest } from '../src/core/world.ts'
import { box } from '../src/core/mapfile.ts'
test('health of one man', () => { const d = { hps: [0, 700, '40', -5, 9e9] }; assert.deepEqual([0, 1, 2, 3, 4, 9].map(i => manHp(d, i)), [0, 700, 40, 0, 95000, 0]); assert.equal(manHp({}, 0), 0) })
test('a cover area fills with places that look along its arrow', () => {
  const p = newProject('t', 41), g = new Ground(p), o = newObj(p, 'coverzone', [100, 200, 0], 90, { w: 48, l: 430 }), L = zoneCovers(o, g); assert.equal(L.length, 5); assert.ok(L.every(c => c.yaw === 90 && Math.abs(c.o[1] - 200) < 1 && Math.abs(c.o[0] - 100) < 215)); assert.ok(L.every(c => c.cls === 'node_concealment_crouch'))
  assert.ok(zoneCovers({ ...o, d: { ...o.d, cov: 'stand' } }, g).every(c => c.cls === 'node_cover_stand')); assert.ok(zoneCovers({ ...o, d: { ...o.d, w: 3000, l: 3000 } }, g).length <= 80)
  p.objs.push(o); const z = newObj(p, 'zone', [100, 200, 0], 0, { w: 600, l: 300, h: 200 }); assert.equal(areaPosts(z, p, g, { model: () => null, building: () => null }).length, 5)
})
test('the kind of cover follows what stands in front', () => {
  const p = newProject('t', 41), g = new Ground(p), o = newObj(p, 'coverzone', [0, 0, 0], 0, { w: 40, l: 60 }), kind = (...b: ReturnType<typeof box>[]) => zoneCovers(o, g, solidTest(b)).map(c => c.cls.replace('node_', '')); const front = (y0: number, y1: number, h: number) => box(24, y0, 0, 40, y1, h, 'x')
  assert.deepEqual(kind(front(-200, 200, 38)), ['cover_crouch']); assert.deepEqual(kind(front(-200, 200, 54)), ['cover_stand']); assert.deepEqual(kind(front(-200, 14, 120)), ['cover_left']); assert.deepEqual(kind(front(-14, 200, 120)), ['cover_right']); assert.deepEqual(kind(), ['concealment_crouch'])
})
test('places to appear are taken in the order they were chosen, or mixed', async () => {
  const { build } = await import('../src/core/compile.ts'), { newObj, newProject } = await import('../src/core/defaults.ts'), N: any = { model: () => ({ mins: [-12, -22, 0], maxs: [12, 22, 8], coll: true }), alias: (n: string) => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
  const p = newProject(), P = [1, 2, 3].map(i => newObj(p, 'spawnpt', [i * 300, 500, 0])), s = newObj(p, 'soldier', [0, 0, 0], 0, { start: 'event', born: 'spots', spots: [P[2].id, P[0].id, P[1].id] }); p.objs.push(newObj(p, 'player', [900, 0, 0]), ...P, s)
  const g = build(p, N).gsc; assert.ok(g.includes('u.inorder = 1;')); assert.deepEqual([...g.matchAll(/u\.spots\[(\d)\] = "(\w+)"/g)].map(m => m[2]), [P[2].id, P[0].id, P[1].id]); for (const q of P) assert.ok(g.includes(`fe_org["${q.id}"]`)); s.d.sorder = 'random'; assert.ok(!build(p, N).gsc.includes('u.inorder'))
})
