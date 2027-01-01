import test from 'node:test'
import assert from 'node:assert/strict'
import { crumbless } from '../src/core/assets.ts'
import { EMBERS, charFires, charSheet } from '../src/core/char.ts'
import { build } from '../src/core/compile.ts'
import type { Assets } from '../src/core/compile.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { box } from '../src/core/mapfile.ts'
import { addReady } from '../src/core/ready.ts'
import { ORIG2 } from '../src/core/setpieces4.ts'
const A: Assets = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: n => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const base = () => { const p = newProject('x'); p.objs.push(newObj(p, 'player', [0, -900, 0], 90)); return p }
const put = (p: any, t: string, at: any, d = {}, yaw = 0) => { const o = newObj(p, t, at, yaw, d); p.objs.push(o); return o }
const ent = (m: string, id: string) => m.split('// entity').find(e => e.includes(`"fe_${id}"`)) ?? ''
test('a burnt sheet is strong in the middle and gone at its edges', () => {
  const o = put(base(), 'char', [0, 0, 0], { w: 300, l: 240 }), V = charSheet(o).flatMap(q => q.rows.flat()); assert.ok(V.some(v => v[8] === 255))
  for (const v of V) if (Math.abs(Math.abs(v[0]) - 150) < .1 || Math.abs(Math.abs(v[1]) - 120) < .1) assert.equal(v[8], 0)
  assert.ok(charSheet(o).every(q => q.rows.length <= 9 && q.rows[0].length <= 9)); assert.ok(charSheet(o, x => x > 0).flatMap(q => q.rows.flat()).every(v => v[0] <= 0 || !v[8]), 'nothing glows over a hole')
  assert.equal(charFires(o).length, 5); for (const f of charFires(o)) assert.ok(Math.abs(f[0]) < 150 && Math.abs(f[1]) < 120)
})
test('it waits hidden for the scenario, or burns from the start', () => {
  const p = base(), a = put(p, 'char', [0, 0, 0]), b = put(p, 'char', [400, 0, 0], { when: 'begin', sec: 0 }), w = put(p, 'char', [800, 0, 20], { on: 'wall', w: 120, l: 100, fires: 2 }, 90), B = build(p, A)
  assert.match(ent(B.map, a.id), /fe_hide/); assert.ok(ent(B.map, a.id).includes(EMBERS)); assert.doesNotMatch(ent(B.map, b.id), /fe_hide/); assert.ok(ent(B.map, w.id).includes(EMBERS))
  assert.match(B.gsc, new RegExp(`fe_char\\["${a.id}"\\] = c`)); assert.match(B.gsc, new RegExp(`fe_charids\\[2\\] = "${w.id}"`)); assert.match(B.gsc, /loadfx \("fx\/fire\/firesmall/)
})
test('the bomb on a house names its parts, and the results of the older action stay as they were', () => {
  const p = base(), c = put(p, 'char', [0, 0, 0]), q = put(p, 'point', [0, 0, 0]), e = newEvent(p, 'start', {}); e.acts = [{ t: 'raid', a: { p: q.id, chars: [c.id] } }, { t: 'char', a: { o: c.id } }, { t: 'ruin', a: { p: q.id } }]; p.events.push(e); const g = build(p, A).gsc
  assert.match(g, new RegExp(`a_raid \\("${q.id}", "r0", 1, maps\\\\_fe::names \\(\\), maps\\\\_fe::names \\("${c.id}"\\), 220, 300, 1, 1\\)`)); assert.match(g, new RegExp(`a_char \\("${c.id}"\\)`)); assert.match(g, /a_ruin \(".*", "r1"\)/); assert.match(g, /windowsmoke_col1/)
})
test('a ceiling burns on its lower side, and nobody below dies of it', () => {
  const p = base(), c = put(p, 'char', [0, 0, 120], { on: 'ceil', w: 200, l: 160, fires: 3 }), S = charSheet(c), B = build(p, A); assert.ok(S.flatMap(q => q.rows.flat()).every(v => v[2] < 0)); assert.ok(charFires(c).every(q => q[2] < 0))
  for (const { rows: [[a, d], [b]] } of S) assert.ok((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) < 0, 'it looks down'); assert.ok(ent(B.map, c.id).includes(EMBERS)); assert.match(B.gsc, /c\.kill = 0;/)
})
test('paratroopers on the ground start an event', () => { const p = base(), s = put(p, 'soldier', [0, 0, 0], { chute: true, start: 'event' }), e = newEvent(p, 'landed', { u: s.id }); e.acts = [{ t: 'save', a: {} }]; p.events.push(e); assert.match(build(p, A).gsc, new RegExp(`e_landed \\("${e.id}", "${s.id}", "all"\\)`)) })
test('the number after the text of a distance never touches it', () => { const run = (text: string) => { const p = base(), q = put(p, 'point', [0, 0, 0]), e = newEvent(p, 'start', {}); e.acts = [{ t: 'range', a: { p: q.id, text } }]; p.events.push(e); return build(p, A).str }; assert.match(run('Köye'), /Koye: "|Köye: "/); assert.match(run('Kalan: '), /Kalan: "/) })
test('crumbs that are mostly undrawn are not drawn at all', () => { const d = box(0, 0, 0, 2, 1, 24, 'a/b'); d.faces.slice(0, 4).forEach(f => { f.sh = 'common/caulk' }); assert.ok(crumbless([d])[0].text(0).split('common/caulk').length === 7); const full = box(0, 0, 0, 2, 1, 24, 'a/b'), big = box(0, 0, 0, 8, 1, 90, 'a/b'); assert.deepEqual(crumbless([full, big]), [full, big]) })
test('the ready scene of the bombed house fits together', () => {
  const s = ORIG2.find(q => q.id === 'mghouse')!, { p } = addReady(base(), s, [0, 0, 0], tr => tr), B = build(p, A); const cs = p.objs.filter(o => o.t === 'char'); assert.equal(cs.length, 2); for (const c of cs) assert.ok(ent(B.map, c.id).includes(EMBERS)); assert.match(B.gsc, /a_raid/); assert.ok(B.map.includes('fe_floor'), 'the floor behind the wall breaks too')
})
