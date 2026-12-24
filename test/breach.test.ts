import test from 'node:test'
import assert from 'node:assert/strict'
import { Brush, Xf, box, dot } from '../src/core/mapfile.ts'
import type { Prim } from '../src/core/mapfile.ts'
import { breach, carryHoles, holeShape, outline, outlineBox } from '../src/core/breach.ts'
import type { UV } from '../src/core/breach.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
const vol = (b: Brush) => { const v = b.verts(), c = [0, 1, 2].map(i => v.reduce((s, p) => s + p[i], 0) / v.length); let sum = 0; b.planes().forEach(([n, d]) => { const f = v.filter(p => Math.abs(dot(n, p) - d) < .15); if (f.length < 3) return; const m = [0, 1, 2].map(i => f.reduce((s, p) => s + p[i], 0) / f.length), u = f[0].map((x, i) => x - m[i]), l = Math.hypot(...u), U = u.map(x => x / l), W = [n[1] * U[2] - n[2] * U[1], n[2] * U[0] - n[0] * U[2], n[0] * U[1] - n[1] * U[0]], a = f.map(p => { const q = p.map((x, i) => x - m[i]); return [q[0] * U[0] + q[1] * U[1] + q[2] * U[2], q[0] * W[0] + q[1] * W[1] + q[2] * W[2]] }).sort((x, y) => Math.atan2(x[1], x[0]) - Math.atan2(y[1], y[0])); let A = 0; a.forEach((x, i) => { const y = a[(i + 1) % a.length]; A += (x[0] * y[1] - x[1] * y[0]) / 2 }); sum += A * (d - n[0] * c[0] - n[1] * c[1] - n[2] * c[2]) / 3 }); return sum }
const area = (P: UV[]) => Math.abs(P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - a[1] * b[0] }, 0) / 2)
const make = (pts: UV[], yaw: number, d: any = {}) => { const p = newProject('t', 65); return newObj(p, 'brk', [100, 50, 0], yaw, { pts, ...d }) }
const drawn = outline(Array.from({ length: 60 }, (_, i) => { const a = i / 60 * Math.PI * 2, r = 50 + 14 * Math.sin(a * 3); return [Math.cos(a) * r, Math.sin(a) * r * .8] as UV }))!
const horns: UV[] = [[-60, -40], [60, -40], [60, 40], [20, 40], [20, 0], [-20, 0], [-20, 40], [-60, 40]]
test('the hole is cut out of the wall and nothing gets lost', () => {
  for (const [n, P] of [['rect', holeShape('rect', 112, 96)], ['rough', holeShape('rough', 112, 96)], ['pen', drawn], ['horns', horns]] as [string, UV[]][]) for (const yaw of [0, 90, 37]) {
    const o = make(P, yaw), at: [number, number, number] = [100, 50, 80], X = new Xf(yaw, at), wall = [box(-14, -200, -80, 0, 5, 100, 'a/brick').moved(X), box(-14, 5, -80, 0, 200, 100, 'a/brick').moved(X)], far = box(300, 0, 0, 340, 40, 40, 'a/far').moved(X), floor = box(-300, -200, -96, 0, 200, -30, 'a/floor').moved(X); void floor
    const r = breach([...wall, far] as Prim[], o, at), before = wall.reduce((s, b) => s + vol(b), 0), loose = r.pieces.reduce((s, q) => s + q.prims.reduce((t, b) => t + vol(b), 0), 0), left = r.prims.reduce((s, b) => s + (b === far ? 0 : vol(b as Brush)), 0)
    assert.ok(Math.abs(before - loose - left) < before * .004, `${n} ${yaw}: ${before} ${loose} ${left}`); assert.ok(Math.abs(loose - area(P) * 14) < area(P) * 14 * .12, `${n} ${yaw}: hole ${loose / 14} drawn ${area(P)}`)
    assert.ok(r.prims.includes(far)); assert.ok(r.pieces.length >= 6 && r.pieces.length <= 34, `${n} ${r.pieces.length}`); assert.equal(r.sh, 'a/brick'); assert.ok(r.hit)
  }
})
test('floors stay whole and an outline in the air breaks nothing', () => { const o = make(holeShape('rect', 96, 96), 0), at: [number, number, number] = [0, 0, 40], floor = box(-200, -200, -10, 0, 200, 0, 'a/floor'); const r = breach([floor], o, at); assert.equal(r.pieces.length, 0); assert.deepEqual(r.prims, [floor]) })
test('holes go with their wall', () => { const p = newProject('t', 65), h = newObj(p, 'house', [0, 0, 0], 0, {}), b = newObj(p, 'brk', [100, 0, 60], 0, { host: h.id }), a = [h, b], n = carryHoles(a, [{ ...h, p: [500, 0, 0], yaw: 90 }, b])[1]; assert.deepEqual(n.p.map(Math.round), [500, 100, 60]); assert.equal(n.yaw, 90); assert.equal(carryHoles(a, [h, { ...b, yaw: 5 }])[1].yaw, 5) })
test('a scribble that is too small is no hole', () => { assert.equal(outline([[0, 0], [5, 0], [3, 4]]), null); assert.ok(outlineBox(drawn)[2] > 40) })
