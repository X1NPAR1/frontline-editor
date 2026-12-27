import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { inSky, lowPoints, nextHeight } from '../src/core/skyway.ts'
import { applyFix } from '../src/core/fixes.ts'
import { check } from '../src/core/check.ts'
import { Ground, worldPos } from '../src/core/world.ts'
const way = (z: number[], veh = 'stuka') => { const p = newProject('x'), W = z.map((q, i) => newObj(p, 'vwp', [i * 1000, 0, q])); W.forEach((o, i) => { if (W[i + 1]) o.d.links = [{ to: W[i + 1].id, w: 1 }] }); const v = newObj(p, 'vehicle', [0, 0, 0], 0, { veh, route: W[0].id }); p.objs.push(newObj(p, 'player', [0, -900, 0]), v, ...W); return { p, v, W } }
const hill = (p: any) => { const { n } = p.terrain; for (let i = 0; i < n * n; i++) if (i % n > n / 2 + 8) p.terrain.h[i] = 200 }
test('the next point of a plane stays at its height, also over a hill', () => {
  const { p, W } = way([900, 900]); hill(p); const g = new Ground(p), z = nextHeight(p.objs, g, W[1], 2500, 0)!; assert.ok(g.at(2500, 0) > 100); assert.ok(Math.abs(z + g.at(2500, 0) - worldPos(g, W[1])[2]) <= 1)
})
test('a road stays on the ground', () => { const { p, W } = way([0, 0], 'truck'), g = new Ground(p); assert.equal(inSky(p.objs, W[1].id), false); assert.equal(nextHeight(p.objs, g, W[1], 2000, 0), undefined); assert.deepEqual(lowPoints(p.objs, g, p.objs[1]).ids, []) })
test('points on the ground are named and one button lifts them', () => {
  const { p, v, W } = way([900, 900, 0, 0]), A = { building: () => null } as any, i = check(p, A).find(q => q.fix?.some(f => f.k === 'lift'))!; assert.equal(i.obj, v.id); assert.match(i.m[0], /2 noktası/)
  const q = applyFix(p, i.fix![0], i); assert.deepEqual(q.objs.filter(o => o.t === 'vwp').map(o => o.p[2]), [900, 900, 900, 900]); assert.ok(!check(q, A).some(c => c.fix?.some(f => f.k === 'lift'))); assert.equal(W[2].p[2], 0)
})
