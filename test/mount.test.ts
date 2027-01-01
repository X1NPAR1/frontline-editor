import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { Ground, farGround, layersOf, mountCards, mountPlants, terrainPatches } from '../src/core/world.ts'
import { farTrees, FARS, MOUNTS, farPeaks } from '../src/core/mount.ts'
import { CARDS } from '../src/core/plants.ts'
import { kernel, soften } from '../src/core/soften.ts'

const N = 65, H = 64 * 64, deg = (v: number) => Math.atan(v / 128) * 180 / Math.PI
const land = (z: (x: number, y: number) => number) => { const p = newProject('t', N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) p.terrain.h[j * N + i] = z(i * 128 - H, j * 128 - H); return p }
const steepest = (h: ArrayLike<number>) => { let m = 0; for (let j = 6; j < N - 7; j++) for (let i = 6; i < N - 7; i++) m = Math.max(m, Math.abs(h[j * N + i + 1] - h[j * N + i]), Math.abs(h[(j + 1) * N + i] - h[j * N + i])); return deg(m) }

test('a house on a slope stands on level ground and its bank runs out gently', () => {
  for (const [k, most] of [[.27, 30], [.466, 38], [.6, 47]]) { const p = land(x => x * k); p.objs.push(newObj(p, 'house', [0, 0, 0], 30, { earth: 'flat', hollow: 'flat' })); const g = new Ground(p); assert.ok(Math.abs(g.at(100, 100) - g.at(-100, -100)) < 1); assert.ok(steepest(g.h) < most, `${k}: ${steepest(g.h)}`) }
  for (const k of [.27, .5]) { const p = land(x => x * k), o = newObj(p, 'road', [0, -2500, 0]); o.d = { ...o.d, pts: [[0, 0], [0, 5000]] }; p.objs.push(o); assert.ok(steepest(new Ground(p).h) < 42) }
})
test('on nearly level ground houses and roads change nothing they did not change before', () => { const p = land((x, y) => 12 * Math.sin(x / 700) + 10 * Math.cos(y / 900)); p.objs.push(newObj(p, 'house', [0, 0, 0])); const g = new Ground(p); for (let i = 0; i < N * N; i++) { const x = (i % N) * 128 - H, y = Math.floor(i / N) * 128 - H; if (Math.hypot(x, y) > 900) assert.equal(g.h[i], p.terrain.h[i]) } })
test('the Smooth brush keeps slopes and hilltops and takes steps and bumps away', () => {
  assert.ok(Math.abs(kernel(3).reduce((s, k) => s + k[2], 0) - 1) < 1e-9)
  const rub = (p: ReturnType<typeof land>, n: number, x = 0, y = 0, R = 900) => { for (let i = 0; i < n; i++) { const h = p.terrain.h.slice(); soften(h, new Ground(p), x, y, R, .5); p.terrain.h = h } return p.terrain.h }
  const mid = 32 * N + 32, slope = land(x => x * .4); rub(slope, 20); assert.ok(slope.terrain.h.every((v, i) => Math.abs(v - ((i % N) * 128 - H) * .4) < .01), 'a slope stays')
  const hill = land((x, y) => 800 * Math.exp(-(x * x + y * y) / 1500 ** 2)); rub(hill, 40); assert.ok(hill.terrain.h[mid] > 770, 'the top was ' + hill.terrain.h[mid])
  const step = land(x => x < 0 ? 0 : 300), was = steepest(step.terrain.h); for (const y of [-900, -450, 0, 450, 900]) rub(step, 25, 0, y); const row = Array.from({ length: 20 }, (_, i) => step.terrain.h[32 * N + 22 + i]), now = deg(Math.max(...row.slice(1).map((v, i) => Math.abs(v - row[i])))); assert.ok(was > 60 && now < 40, `${was} -> ${now}`); assert.ok(row[0] < 30 && row[19] > 270, 'both sides stay where they are')
  const bump = land((x, y) => Math.hypot(x, y) < 100 ? 200 : 0); rub(bump, 20); assert.ok(bump.terrain.h[mid] < 60)
})
test('ground under a house is left alone by the brush', () => { const p = land(x => x * .4); p.objs.push(newObj(p, 'house', [0, 0, 0])); const z = new Ground(p).at(0, 0); for (let i = 0; i < 15; i++) { const h = p.terrain.h.slice(); soften(h, new Ground(p), 200, 0, 800, .6); p.terrain.h = h } assert.ok(Math.abs(new Ground(p).at(0, 0) - z) < 1) })
const mount = (p: ReturnType<typeof land>, look: keyof typeof MOUNTS, d = {}) => { const m = MOUNTS[look], o = newObj(p, 'mount', [0, 0, 0], 0, { look, h: m.h, w: m.w, rough: m.rough, pts: [[-150, 0], [150, 0]], ...d }); p.objs.push(o); return o }
test('mountains rise from the ground, end at their foot and are as steep as those of the game', () => {
  for (const k of Object.keys(MOUNTS) as (keyof typeof MOUNTS)[]) {
    const p = newProject('t', N); mount(p, k); const g = new Ground(p), top = Math.max(...g.h); assert.ok(top > MOUNTS[k].h * .45 && top <= MOUNTS[k].h * 1.01, k + top); assert.equal(g.at(-3500, -3500), 0)
    const a = steepest(g.h); assert.ok(k === 'green' ? a < 45 : a > 45 && a < 82, `${k} ${a}`)
    const sh = new Set(terrainPatches(p, g).map(q => q.sh)); assert.ok(sh.has('fe/mount_dirt')); if (k !== 'green') assert.ok(sh.has('fe/mount_rock')); assert.equal(sh.has('fe/mount_snow'), k === 'snow')
    for (const q of [...terrainPatches(p, g), ...farGround(p, g)]) for (const r of q.rows) for (const v of r) assert.ok(v.every(Number.isFinite))
  }
})
test('in winter the grass of a mountain is snow, and a house can stand on one', () => {
  const p = newProject('t', N); p.terrain.paint[0] = 'belgium/ground/snow@1024lightfill'; mount(p, 'rock'); assert.ok(!terrainPatches(p, new Ground(p)).some(q => q.sh === 'fe/mount_dirt'))
  p.objs.push(newObj(p, 'house', [900, 0, 0])); const g = new Ground(p); assert.ok(g.at(900, 0) > 100); assert.ok(Math.abs(g.at(800, 60) - g.at(1000, -60)) < 1)
})
test('rock stays away from roads and from what was painted by hand', () => {
  const p = newProject('t', N); mount(p, 'rock'); const q = (g: Ground) => layersOf(p, g).find(l => l.sh === 'fe/mount_rock')!.w, k = 32 * N + 38; assert.ok(q(new Ground(p))[k] > 100); const o = newObj(p, 'road', [(38 - 32) * 128, -3000, 0]); o.d = { ...o.d, pts: [[0, 0], [0, 6000]] }; p.objs.push(o); assert.ok(q(new Ground(p))[k] < 60)
  p.objs.pop(); p.terrain.paint.push('normandy/ground/a_grass1b'); p.terrain.w.push(new Array(N * N).fill(255)); assert.equal(layersOf(p, new Ground(p)).length, 0)
})
test('far mountains stand outside the field and are off unless asked for', () => {
  const p = newProject('t', N); assert.equal(farPeaks(p, H, 7168, 0).length, 0)
  for (const [k] of FARS.slice(1)) { p.env = { ...p.env, farm: k }; const F = farPeaks(p, H, 7168, 0); assert.ok(F.length > 20); for (const q of F) for (const r of q.rows) for (const v of r) { assert.ok(Math.max(Math.abs(v[0]), Math.abs(v[1])) > H - 200); assert.ok(Math.max(Math.abs(v[0]), Math.abs(v[1])) < H + 7168) } }
})

test('there are more kinds of far mountains, more of them when asked, with stones and trees on them', () => {
  const p = newProject('t', N), far = 7168; assert.ok(FARS.length >= 8); assert.equal(farTrees(p, H, far, 0, CARDS).length, 0)
  for (const [k] of FARS.slice(1)) { p.env = { ...p.env, farm: k }; const at = (n: string) => { p.env = { ...p.env, farn: n }; return farPeaks(p, H, far, 0) }, few = at('few'), many = at('many'); assert.ok(few.length); assert.ok(many.some(q => q.rows.length > 1)); const top = Math.max(...many.flatMap(q => q.rows.flat().map(v => v[2]))); assert.ok(top > 700 && top < 4000, `${k} ${top}`); for (const q of many) { assert.ok(q.rows.length <= 9 && q.rows[0].length <= 9); for (const v of q.rows.flat()) assert.ok(v.every(Number.isFinite)) }
    const T = farTrees(p, H, far, 0, CARDS); if (k === 'peaks') { assert.equal(T.length, 0); assert.ok(many.length > few.length); continue } assert.ok(T.length > 60 && T.length < 5000, `${k}: ${T.length} trees`); assert.ok(many.some(q => q.sh === 'fe/mount_rock') && many.some(q => q.sh === 'fe/ground_stones')); p.env = { ...p.env, fart: false }; assert.equal(farTrees(p, H, far, 0, CARDS).length, 0); p.env = { ...p.env, fart: true }
    // their pictures look at the map
    for (const q of T) { const [a, b, c] = [q.rows[0][0], q.rows[1][0], q.rows[0][1]], u = [0, 1, 2].map(i => b[i] - a[i]), w = [0, 1, 2].map(i => c[i] - a[i]), nx = u[1] * w[2] - u[2] * w[1], ny = u[2] * w[0] - u[0] * w[2]; assert.ok(nx * a[0] + ny * a[1] < 0, 'a tree looks away') } }
})
test('a planted green hill has trees, bushes, grass, stones and flat trees behind; older ones stay bare', () => {
  const p = newProject('t', N), o = newObj(p, 'mount', [1500, 0, 0], 0, { look: 'green', h: 480, w: 2800, rough: 30, pts: [[-100, 0], [100, 0]] }); p.objs.push(o); let g = new Ground(p); assert.equal(mountPlants(o, g, p.objs, false).length, 0); assert.equal(mountCards(o, g, p.objs, false).length, 0); assert.ok(!layersOf(p, g).some(l => l.sh === 'fe/ground_rock'))
  o.d.grow = 'few'; g = new Ground(p); const L = mountPlants(o, g, p.objs, false), tree = L.filter(m => /tree/.test(m.model) && !/shrub/.test(m.model)); assert.ok(L.length > 80 && L.length < 500, `${L.length}`); assert.ok(tree.length > 3 && tree.length < 40, `${tree.length}`); for (const m of L) assert.ok(Math.hypot(m.p[0] - 1500, m.p[1]) < 1420)
  const C = mountCards(o, g, p.objs, false); assert.ok(C.length > 4); for (const c of C) assert.ok(c.rows[0][0][0] > 1500, 'they stand on the far side'); assert.ok(layersOf(p, g).some(l => l.sh === 'fe/ground_rock') && layersOf(p, g).some(l => l.sh === 'fe/ground_stones'))
})
