import test from 'node:test'
import assert from 'node:assert/strict'
import { Brush, Patch, Xf, box, dot } from '../src/core/mapfile.ts'
import type { Prim } from '../src/core/mapfile.ts'
import { breach, breachAll, panels, stretch, carryHoles, holeShape, outline, outlineBox } from '../src/core/breach.ts'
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
    const r = breach([...wall, far] as Prim[], o, at), before = wall.reduce((s, b) => s + vol(b), 0), loose = r.pieces.reduce((s, q) => s + q.prims.reduce((t, b) => t + vol(b as Brush), 0), 0), left = r.prims.reduce((s, b) => s + (b === far ? 0 : vol(b as Brush)), 0)
    assert.ok(Math.abs(before - loose - left) < before * .004, `${n} ${yaw}: ${before} ${loose} ${left}`); assert.ok(Math.abs(loose - area(P) * 14) < area(P) * 14 * .12, `${n} ${yaw}: hole ${loose / 14} drawn ${area(P)}`)
    assert.ok(r.prims.includes(far)); assert.ok(r.pieces.length >= 6 && r.pieces.length <= 34, `${n} ${r.pieces.length}`); assert.equal(r.sh, 'a/brick'); assert.ok(r.hit)
  }
})
test('floors stay whole and an outline in the air breaks nothing', () => { const o = make(holeShape('rect', 96, 96), 0), at: [number, number, number] = [0, 0, 40], floor = box(-200, -200, -10, 0, 200, 0, 'a/floor'); const r = breach([floor], o, at); assert.equal(r.pieces.length, 0); assert.deepEqual(r.prims, [floor]) })
test('holes go with their wall', () => { const p = newProject('t', 65), h = newObj(p, 'house', [0, 0, 0], 0, {}), b = newObj(p, 'brk', [100, 0, 60], 0, { host: h.id }), a = [h, b], n = carryHoles(a, [{ ...h, p: [500, 0, 0], yaw: 90 }, b])[1]; assert.deepEqual(n.p.map(Math.round), [500, 100, 60]); assert.equal(n.yaw, 90); assert.equal(carryHoles(a, [h, { ...b, yaw: 5 }])[1].yaw, 5) })
test('a scribble that is too small is no hole', () => { assert.equal(outline([[0, 0], [5, 0], [3, 4]]), null); assert.ok(outlineBox(drawn)[2] > 40) })

test('an outline around a corner breaks both walls and the corner between them', () => {
  for (const yaw of [0, 90, 37]) for (const side of [1, -1]) for (const outer of [true, false]) {
    const X = new Xf(yaw, [100, 50, 80]), turn = side * (outer ? 90 : -90), F = side * 40, S = (a: number, b: number) => [Math.min(a, b), Math.max(a, b)], W = (x: number[], y: number[]) => box(x[0], y[0], -80, x[1], y[1], 100, 'a/brick').moved(X)
    const wall = [W([-14, 0], S(-side * 200, F)), outer ? W([-200, -14], S(F, F - side * 14)) : W([-14, 200], S(F, F + side * 14))], o = make(holeShape('rect', 120, 80).map(q => [q[0] + F, q[1]] as UV), yaw, { fold: [{ y: F, turn }] })
    const P = panels(o); assert.equal(P.length, 2); const r = breachAll(wall as Prim[], o, [100, 50, 80]), total = wall.reduce((s, b) => s + vol(b), 0), loose = r.parts.reduce((s, q) => s + q.pieces.reduce((t, p) => t + p.prims.reduce((u, b) => u + vol(b as Brush), 0), 0), 0), left = r.prims.reduce((s, b) => s + vol(b as Brush), 0)
    assert.ok(Math.abs(total - loose - left) < total * .004, `${yaw} ${side} ${outer}: ${total} ${loose} ${left}`); assert.equal(r.parts.filter(q => q.hit).length, 2)
    // nothing is left standing in the corner at the height of the hole
    const c = X.pt([-7, F + (outer ? -side * 7 : side * 7), 0]), stands = (r.prims as Brush[]).some(b => b.planes().every(([n, d]) => dot(n, c) < d - .1)); assert.equal(stands, false, `post ${yaw} ${side} ${outer}`)
  }
})
test('an outline on one wall stays as it was, and a size keeps the corner in place', () => { const o = make(holeShape('rect', 120, 80), 30); assert.deepEqual(panels(o, true), [{ yaw: 30, off: [0, 0], pts: o.d.pts }]); assert.deepEqual(outlineBox(stretch({ pts: [[-20, -40], [100, -40], [100, 40], [-20, 40]], fold: [{ y: 40, turn: 90 }] }, 2, 1).pts), [-80, -40, 160, 40]) })

test('the upper floor behind the wall breaks back in uneven strips', () => {
  for (const yaw of [0, 90, 37]) {
    const at: [number, number, number] = [100, 50, 150], X = new Xf(yaw, at), o = make(holeShape('rough', 140, 120), yaw), W = (a: number[], sh = 'a/brick') => box(a[0], a[1], a[2], a[3], a[4], a[5], sh).moved(X)
    const wall = W([-14, -200, -150, 0, 200, 140]), floor = W([-300, -200, -24, -14, 200, -14], 'a/floor'), base = W([-300, -200, -158, -14, 200, -150], 'a/floor'), all = [wall, floor, base] as Prim[]
    const r = breach(all, o, at, () => 0), F = r.pieces.filter(q => q.floor), v = F.flatMap(q => q.prims).reduce((s, b) => s + vol(b as Brush), 0) / 10
    assert.ok(F.length >= 4 && F.length <= 14, `${F.length}`); assert.ok(v > 2200 && v < 8500, `${yaw} ${v}`); assert.ok(r.prims.includes(base), 'the ground floor stays'); assert.ok(!r.prims.includes(floor)); assert.ok(r.fallen.length > 5)
    // together the parts are the floor again; the torn boards hide inside what falls
    const left = (r.prims as Brush[]).filter(b => b.faces.some(f => f.sh === 'a/floor') && b !== base).reduce((s, b) => s + vol(b as Brush), 0) / 10; assert.ok(Math.abs(left + v - 286 * 400) < 300, `${left + v}`)
    const stubs = (r.prims as Brush[]).filter(b => b.faces.every(f => /barnboard|trim/.test(f.sh))); assert.ok(stubs.length > 5); for (const b of stubs) for (const p of b.verts()) assert.ok([...F.flatMap(q => q.prims), ...r.prims.filter(q => q !== b && (q as Brush).faces.some(f => f.sh === 'a/floor'))].some(q => (q as Brush).planes().every(([n, d]) => dot(n, p) < d + 1.5)), 'a board shows before the wall breaks')
    // the lying boards are on the floor below
    for (const b of r.fallen) assert.ok(b.verts().every(p => p[2] > -2 && p[2] < 6)); assert.equal(breach(all, { ...o, d: { ...o.d, floor: false } }, at, () => 0).pieces.some(q => q.floor), false)
    // a cupboard keeps the floor under it
    const c = X.pt([-34, 0, -14]), k = breach(all, o, at, () => 0, [{ p: c, r: 14 }]), under = X.pt([-34, 0, -18]); assert.ok((k.prims as Brush[]).some(b => b.planes().every(([n, d]) => dot(n, under) < d + .01)), 'floor under the cupboard'); assert.ok(!(r.prims as Brush[]).some(b => b.planes().every(([n, d]) => dot(n, under) < d + .01)) )
  }
})
const flat = (p: Patch) => p.rows.flat().map(v => [v[0], v[1], v[2]] as [number, number, number]), big = (l: Prim[]) => l.reduce((s, q) => { if (!(q instanceof Patch)) return s; const [a, b, c, d] = flat(q), x = (u: number[], v: number[], w: number[]) => { const e = [0, 1, 2].map(i => v[i] - u[i]), f = [0, 1, 2].map(i => w[i] - u[i]); return Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]) / 2 }; return s + x(a, b, c) + x(b, d, c) }, 0)
test('a picture that lies on the wall as a sheet breaks with it', () => {
  for (const yaw of [0, 90, 37]) for (const P of [holeShape('rough', 112, 96), drawn, horns]) {
    const at: [number, number, number] = [100, 50, 80], X = new Xf(yaw, at), o = make(P, yaw), wall = box(-14, -200, -80, 0, 200, 100, 'common/caulk').moved(X), pv = (y: number, z: number, x = 0) => [...X.pt([x, y, z]), y / 64, z / 64, 255, 255, 255, 255] as any
    const front = new Patch('a/brick', [[pv(-200, -80), pv(200, -80)], [pv(-200, 100), pv(200, 100)]]), far = new Patch('a/brick', [[pv(-200, -80, -90), pv(200, -80, -90)], [pv(-200, 100, -90), pv(200, 100, -90)]])
    const r = breach([wall, front, far], o, at), all = big([front]), stay = big(r.prims.filter(q => q !== far)), gone = r.pieces.reduce((s, q) => s + big(q.prims), 0)
    assert.ok(r.prims.includes(far)); assert.ok(!r.prims.includes(front)); assert.equal(r.sh, 'a/brick'); assert.ok(Math.abs(all - stay - gone) < all * .01, `${yaw}: ${all} ${stay} ${gone}`); assert.ok(Math.abs(gone - area(P)) < area(P) * .12, `${gone} ${area(P)}`)
    // the edge of the hole shows stone, not nothing; and every corner keeps its place on the picture
    assert.ok(r.prims.some(q => q instanceof Brush && q.faces.some(f => f.sh === 'a/brick'))); const back = (p: number[]) => { const c = Math.cos(yaw * Math.PI / 180), s = Math.sin(yaw * Math.PI / 180), x = p[0] - at[0], y = p[1] - at[1]; return [(y * c - x * s) / 64, (p[2] - at[2]) / 64] }
    for (const q of [...r.prims, ...r.pieces.flatMap(q => q.prims)]) if (q instanceof Patch && q !== far) for (const v of q.rows.flat()) { const e = back(v); assert.ok(Math.abs(e[0] - v[3]) < .01 && Math.abs(e[1] - v[4]) < .01) }
  }
})
