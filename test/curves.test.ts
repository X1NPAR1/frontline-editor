/** the map tool stops at a certain number of curved faces: faces that touch become one sheet */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { curvesOf, joined } from '../src/core/curves.ts'
import { mend } from '../src/core/dress.ts'
import { softOf } from '../src/core/world.ts'
import { Patch, box, type PVert, type Prim } from '../src/core/mapfile.ts'
const V = (x: number, y: number, z: number, u: number, v: number) => [x, y, z, u, v] as unknown as PVert
/** a pipe of eight sides: each side is a face of its own; `turn`: written from another corner */
const pipe = (x: number, turn = false, jump = 0) => Array.from({ length: 8 }, (_, i) => { const P = (k: number, z: number, u: number) => V(x + Math.cos(k * Math.PI / 4) * 4, Math.sin(k * Math.PI / 4) * 4, z, u + jump * i, z / 64), a = P(i, 0, i), b = P(i, 64, i), c = P(i + 1, 0, i + 1), d = P(i + 1, 64, i + 1); return new Patch('a/pipe', turn && i % 2 ? [[d, b], [c, a]] : [[a, c], [b, d]]) })
/** every triangle that has a size, as text, whatever sheet it is part of */
const cells = (l: Prim[]) => l.flatMap(q => q instanceof Patch ? q.rows[0].slice(1).map((_, i) => [q.rows[0][i], q.rows[0][i + 1], q.rows[1][i], q.rows[1][i + 1]].map(p => p.map(n => Math.round(n * 100) + 0).join()).sort().join(' ')).filter(t => new Set(t.split(' ').map(p => p.split(',').slice(0, 3).join())).size > 2) : []).sort()
test('a map with room keeps every face as it is', () => { const l: Prim[] = [box(0, 0, 0, 8, 8, 8, 'a/wall'), ...pipe(0)]; assert.equal(joined(l, 8), l) })
test('without room the sides of a pipe become one sheet, and nothing is lost or moved', () => {
  for (const l of [pipe(0), pipe(0, true)]) { const w: Prim[] = [...l, box(0, 0, 0, 8, 8, 8, 'a/wall')], r = joined(w, 1); assert.equal(curvesOf(r), 1); assert.equal(r.length, 2); assert.deepEqual(cells(r), cells(w)) }
})
test('a picture that jumps and a face that is a mere triangle stay on their own', () => { assert.equal(curvesOf(joined(pipe(0, false, 5.3), 1)), 8); assert.equal(curvesOf(joined(pipe(0, false, 5), 1)), 1); const t = pipe(0); t[3].rows[1][1] = [...t[3].rows[1][0]] as PVert; const r = joined(t, 1); assert.ok(r.includes(t[3])) })
test('only as much as needed is joined, and never two materials', () => {
  const l = [...pipe(0), ...pipe(100), ...pipe(200)], r = joined(l, 17); assert.equal(curvesOf(r), 17); assert.deepEqual(cells(r), cells(l))
  const m = pipe(0); m.slice(4).forEach(q => { q.sh = 'a/other' }); assert.equal(curvesOf(joined(m, 1)), 2)
})
test('buildings that hung in the air stand on the ground', () => {
  const L = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../catalog/buildings.json'), 'utf8')), D: any[] = Array.isArray(L) ? L : L.defs ?? Object.values(L)[0], of = (id: string) => D.find(q => q.id === id)
  assert.equal(of('tankdrivetown_9').ground, 288); assert.equal(of('redsquare_5').ground, -8); assert.equal(of('tankdrivetown_12').mend.drop.length, 1); assert.equal(of('church').mend.wall.length, 3); assert.equal(of('powcamp_6').mend.wall.length, 5); assert.deepEqual(of('ship_9').mend.lose, ['ship_yacht1'])
})
test('a copy never gets a name too long for the tools, and two long ones stay apart', () => {
  const a = 'belgium/ground/concrete@belgiumrun_extconc1sntrck', b = 'belgium/ground/concrete@belgiumrun_extconc1sntrcks'; for (const n of [a, b]) assert.ok(('textures/' + softOf(n)).length < 64)
  assert.notEqual(softOf(a), softOf(b)); assert.equal(softOf('normandy/foliage@hedge1'), 'fe/soft_normandy_foliage_hedge1')
})
test('a roof drawn from one side gets a back, a wall and what lies outside the box do not', () => {
  const roof = (sh: string, x: number) => new Patch(sh, [[V(x, 0, 200, 0, 0), V(x + 9, 0, 200, 1, 0)], [V(x, 9, 220, 0, 1), V(x + 9, 9, 220, 1, 1)]]), l = [roof('a/roof@shingles', 0), roof('a/wall', 20), roof('a/roof@shingles', 900)], r = mend(l, { back: [[-50, -50, 150, 50, 50, 300]] })
  assert.equal(r.length, 4); assert.deepEqual((r[3] as Patch).rows, [...l[0].rows].reverse()); assert.deepEqual(r.slice(0, 3), l)
})
