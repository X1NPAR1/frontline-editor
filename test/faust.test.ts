import test from 'node:test'
import assert from 'node:assert/strict'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { ACTS } from '../src/core/blocks.ts'
import { build } from '../src/core/compile.ts'
import { STEPS } from '../src/core/quick.ts'
import { defaults, faustsIn, FAUSTBOX } from '../src/core/schema.ts'
import { buildHouse } from '../src/core/house.ts'
import { putWin } from '../src/core/windows.ts'

const NOGAME: any = { model: () => ({ mins: [-12, -22, 0], maxs: [12, 22, 8], coll: true }), alias: (n: string) => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
test('a box holds four, more of them are stacked, an endless one looks full', () => {
  const F = (faust: number) => { const q = faustsIn({ faust }); return [q.all, q.boxes, q.top] }
  assert.deepEqual([1, 4, 5, 8, 20, 0].map(F), [[1, 1, 1], [4, 1, 4], [5, 2, 1], [8, 2, 4], [20, 5, 4], [0, 1, 4]]); assert.equal(FAUSTBOX.slots.length, FAUSTBOX.n)
})
test('the box is written with its places, its bodies and its number', () => {
  const p = newProject(), o = newObj(p, 'item', [0, 0, 0], 0, { item: 'panzerfaust', box: 'full', faust: 6 }); p.objs.push(newObj(p, 'player', [300, 0, 0]), o); const b = build(p, NOGAME)
  assert.match(b.gsc, /s\.left = 6;/); assert.match(b.gsc, /s\.fill = 1;/); assert.equal((b.gsc.match(/s\.slot\[\d\]/g) ?? []).length, 4); assert.equal((b.map.match(new RegExp(`"fe_${o.id}_b\\d"`, 'g')) ?? []).length, 2); assert.match(b.gsc, /prop_panzerfaust_emptybox/)
  o.d.faust = 0; assert.match(build(p, NOGAME).gsc, /s\.left = 9999;/)
})
test('a soldier fires once: the order brings everything it needs', () => {
  const p = newProject(), s = newObj(p, 'soldier', [0, 0, 0], 0, {}); p.objs.push(newObj(p, 'player', [300, 0, 0]), s); const t = newObj(p, 'point', [900, 0, 0]); p.objs.push(t)
  const e = newEvent(p, 'start', {}); e.acts = STEPS.faust.acts({ u: s.id, p: t.id } as any, p) as any; p.events.push(e); const b = build(p, NOGAME)
  assert.match(b.gsc, new RegExp(`a_faust \\("${s.id}", "${t.id}", "", 1, 1, 1\\)`)); for (const m of ['weapon_panzerfaust"', 'weapon_panzerfaust_rocket"', 'fe_faust"', 'panzerfaust_crouchshoot_straight']) assert.ok(b.gsc.includes(m), m); assert.equal(defaults(ACTS.faust.f).safe, true)
})
test('a breakable part drawn on nothing but shutters still breaks', () => {
  let p = newProject(); const h = newObj(p, 'house', [0, 0, 0], 0, { w: 480, l: 384, fl: 2 }); p.objs.push(newObj(p, 'player', [900, 0, 0]), h); const w = buildHouse(h).wins.find(q => Math.abs(q.yaw % 180) === 90)!; p = putWin(p, h.id, w.key, { shut: 'closed', move: 'key' })
  const y = w.w / 2 - 6, z = w.h / 2 - 8, k = newObj(p, 'brk', [w.p[0], w.p[1], w.p[2] + w.h / 2], w.yaw, { host: h.id, depth: 40, pts: [[-y, -z], [y, -z], [y, z], [-y, z]] }); p.objs.push(k); const b = build(p, NOGAME)
  assert.deepEqual(b.empty, []); assert.ok(b.map.includes('fe_brkhit_' + k.id)); k.p[0] += 3000; assert.deepEqual(build(p, NOGAME).empty, [k.id])
})
test('rubble that is not there yet does not hold up the butt of the gun', () => {
  const p = newProject(), g = newObj(p, 'mg', [0, 0, 40], 90, { manned: false }), v = newObj(p, 'vehicle', [0, 1500, 0], 270, { veh: 'tiger' }); p.objs.push(newObj(p, 'player', [900, 0, 0]), g, v)
  const e = newEvent(p, 'start', {}); e.acts = [{ t: 'ruin', a: { ...defaults(ACTS.ruin.f), p: g.id, m: g.id, rub: true } }] as any; p.events.push(e)
  const k = build(p, NOGAME).ents.find(q => String(q.k.targetname).startsWith('fe_ruin_'))!; assert.ok(k); const z = Math.min(...k.prims.flatMap((b: any) => b.verts().map((q: any) => q[2]))); assert.ok(z > 40 + 16, 'above the gun: ' + z)
})
test('men go straight to cover points, without a house', () => {
  const p = newProject(), s = newObj(p, 'soldier', [0, 0, 0], 0, { count: 2 }), a = newObj(p, 'cover', [300, 100, 0], 90, { cov: 'right' }), c = newObj(p, 'cover', [500, 100, 0], 90, { cov: 'crouch' }); p.objs.push(newObj(p, 'player', [900, 0, 0]), s, a, c)
  const e = newEvent(p, 'start', {}); e.acts = [...STEPS.cover.acts({ u: s.id, c: a.id }, p), { t: 'cover', a: { ...defaults(ACTS.cover.f), u: s.id, l: [a.id, c.id] } }] as any; p.events.push(e); const b = build(p, NOGAME)
  const ids = [...b.gsc.matchAll(new RegExp(`a_cover \\("${s.id}", "(g\\d+)", "${a.id}", 1\\)`, 'g'))].map(m => m[1]); assert.equal(ids.length, 2); assert.notEqual(ids[0], ids[1])
  assert.equal((b.gsc.match(new RegExp(`fe::post \\("${ids[0]}"`, 'g')) ?? []).length, 1); assert.equal((b.gsc.match(new RegExp(`fe::post \\("${ids[1]}"`, 'g')) ?? []).length, 2); assert.ok(!b.gsc.includes(`fe::spot ("${ids[1]}"`))
  assert.match(b.gsc, new RegExp(`a_until \\("${s.id}", 60\\)`)); assert.ok(b.gsc.includes(`fe_org["${a.id}"]`)); assert.match(b.map, /"classname" "node_cover_right"/)
})
