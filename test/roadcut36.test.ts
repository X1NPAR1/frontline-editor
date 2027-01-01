import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { Ground, linePts, terrainPatches } from '../src/core/world.ts'
import { cutBeside } from '../src/core/roadcut.ts'
import { check } from '../src/core/check.ts'
const hill = () => { const p = newProject('t', 65), T = p.terrain; for (let j = 0; j < T.n; j++) for (let i = 0; i < T.n; i++) { const x = (i - 32) * T.cell, y = (j - 32) * T.cell; T.h[j * T.n + i] = Math.max(0, 600 * Math.cos(Math.min(Math.PI / 2, Math.hypot(x, y * .5) / 1400))) } return p }
const road = (p: any, d: any, a = -2400, b = 2400) => { const o = newObj(p, 'road', [a, 0, 0], 0, { w: 220, bend: 0, pts: [[0, 0], [b - a, 0]], ...d }); p.objs.push(o); return o }
test('a road cuts straight through a hill and the hill stays beside it', () => {
  const p = hill(); road(p, { through: 'cut' }); const g = new Ground(p); assert.ok(g.sample(g.h, 0, 0) > 550)
  for (let x = -1900; x <= 1900; x += 100) for (const y of [-110, 0, 110]) assert.ok(Math.abs(g.bare(x, y)) < 1.5, `${x} ${y} ${g.bare(x, y)}`)
  assert.ok(g.bare(0, 420) > 180 && g.bare(0, 1000) > 500)
  // banks of 45 degrees
  for (let y = 200; y < 560; y += 32) { const s = (g.bare(0, y + 32) - g.bare(0, y)) / 32; assert.ok(s > .6 && s < 1.35, `${y} ${s}`) }
})
test('without it a road goes over the hill as before', () => { const p = hill(); road(p, {}); const g = new Ground(p); assert.ok(g.bare(0, 0) > 500); assert.equal(g.fine, null); assert.equal(g.ways.length, 0) })
test('a hollow in the way is filled', () => { const p = hill(); p.terrain.h = p.terrain.h.map((h: number) => -h * .5); road(p, { through: 'cut' }); const g = new Ground(p); assert.ok(Math.abs(g.bare(0, 0)) < 1.5); assert.ok(g.bare(0, 900) < -200) })
test('a sunken road lies below flat land and comes up at both ends', () => {
  const p = newProject('t', 65), o = road(p, { sunk: 80 }), g = new Ground(p); assert.ok(Math.abs(g.bare(0, 0) + 80) < 1); assert.ok(Math.abs(g.bare(-2390, 0)) < 3 && Math.abs(g.bare(2390, 0)) < 3); assert.equal(g.bare(0, 600), 0)
  for (let x = -2000; x < 2000; x += 32) assert.ok(Math.abs(g.bare(x + 32, 0) - g.bare(x, 0)) / 32 < .55)
  assert.ok(terrainPatches(p, g).some(q => q.sh.includes('earthbase'))); assert.ok(linePts(o).length > 1)
})
test('two sunken roads that join stay down where they meet', () => { const p = newProject('t', 65); road(p, { sunk: 80 }); const o = newObj(p, 'road', [0, 0, 0], 0, { w: 220, bend: 0, sunk: 80, pts: [[0, 0], [0, 1800]] }); p.objs.push(o); const g = new Ground(p); for (let y = 0; y < 1200; y += 50) assert.ok(Math.abs(g.bare(0, y) + 80) < 2, `${y} ${g.bare(0, y)}`) })
test('another road comes down an easy slope', () => { const p = newProject('t', 65); road(p, { sunk: 120, cutside: 65 }); p.objs.push(newObj(p, 'road', [0, 0, 0], 0, { w: 160, bend: 0, pts: [[0, 0], [0, 1500]] })); const g = new Ground(p); for (let y = 0; y < 700; y += 16) assert.ok((g.bare(0, y + 16) - g.bare(0, y)) / 16 < .6, `${y}`); assert.ok(Math.abs(g.bare(0, 0) + 120) < 1) })
test('what is beside a road', () => { assert.equal(cutBeside(300, 0, -1, 1, false), 0); assert.equal(cutBeside(-300, 0, -1, 1, false), -300); assert.equal(cutBeside(-300, 0, -1, 1, true), 0); assert.equal(cutBeside(300, 0, 100, 1, false), 100); assert.equal(cutBeside(50, 0, 100, 1, false), 50) })
test('a house on the bank and a road that is too steep are told', () => { for (const hollow of ['flat', 'near']) { const p = hill(); p.terrain.h = p.terrain.h.map((h: number) => h * 2); road(p, { through: 'cut' }); p.objs.push(newObj(p, 'house', [0, 330, 0], 0, { hollow })); road(p, { through: 'cut' }, 900, 1900); const M = check(p, { model: () => null, building: () => null } as any).map((i: any) => i.m[1]).join('\n'); assert.equal(/corner over nothing/.test(M), hollow === 'flat', hollow); assert.match(M, /very steep/) } })
