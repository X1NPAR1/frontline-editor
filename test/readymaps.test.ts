import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { planSvg } from '../src/core/mapplan.ts'
import { PLANTS, SPECIES } from '../src/core/plants.ts'
import { READYMAPS, readyMap } from '../src/core/readymaps.ts'
import { winterModel } from '../src/core/season.ts'
import { Ground, RIMMAX, edgeModels, edgeOf, plantModels } from '../src/core/world.ts'
const known = new Set(JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../catalog/buildings.json'), 'utf8')).map((b: { id: string }) => b.id))
test('sixteen ready maps: three and three American, three and three Soviet, four British', () => {
  const n = (s: string, w: boolean) => READYMAPS.filter(m => m.side === s && !!m.winter === w).length
  assert.deepEqual([n('us', false), n('us', true), n('ru', false), n('ru', true), n('uk', false) + n('uk', true)], [3, 3, 3, 3, 4]); assert.equal(new Set(READYMAPS.map(m => m.id)).size, 16)
  for (const m of READYMAPS) { assert.match(m.id, /^[a-z_]{4,24}$/); for (const l of [m.l, m.s]) assert.ok(l[0] && l[1] && l[0] !== l[1]) }
})
for (const m of READYMAPS) test(`${m.id}: only a map, nothing clashes, and it is green, hilly and full`, () => {
  const k = m.make(false), p = k.p, g = new Ground(p), T = p.objs.map(o => o.t); assert.deepEqual(k.bad, []); assert.equal(p.events.length + p.talks.length, 0)
  assert.ok(!T.some(t => ['soldier', 'vehicle', 'mg', 'flak', 'wp', 'zone', 'use'].includes(t))); assert.equal(T.filter(t => t === 'player').length, 1); assert.equal(p.season === 'winter', !!m.winter)
  for (const o of p.objs) if (o.t === 'building') assert.ok(known.has(o.d.b), o.d.b)
  // a name the game does not know shows as a bright pillar
  for (const o of p.objs) if (o.t === 'fx') assert.ok(['smoke/dawnville_smoke2', 'smoke/dawnville_smoke3', 'smoke/windowsmoke_col1'].includes(o.d.fx), o.d.fx)
  assert.ok(T.filter(t => t === 'house' || t === 'building').length >= 12, 'houses'); assert.ok(T.filter(t => t === 'house').length >= 3, 'houses with rooms')
  const kinds = new Set(p.objs.filter(o => o.t === 'plants').flatMap(o => PLANTS[o.d.mix].m.map(q => SPECIES[q[0]].c))), tree = ['leaf', 'pine', 'dead', 'snow'].some(c => kinds.has(c)); assert.ok(tree && kinds.has('bush') && kinds.has('grass'), [...kinds].join())
  const L = p.objs.filter(o => o.t === 'plants').flatMap(o => plantModels(o, g, p.objs)), of = (c: RegExp) => L.filter(q => c.test(SPECIES[q.model]?.c ?? '')).length; assert.ok(of(/leaf|pine|dead|snow/) > 60, 'trees ' + of(/leaf|pine|dead|snow/)); assert.ok(of(/bush/) > 60, 'bushes ' + of(/bush/)); assert.ok(of(/grass/) > 300, 'grass ' + of(/grass/))
  if (m.winter) assert.ok(L.filter(q => winterModel(q.model)).length > 150, 'still there in the snow')
  assert.ok(Math.max(...p.terrain.h) - Math.min(...p.terrain.h) > 60, 'not flat'); const e = edgeOf(p); if (e) assert.ok(edgeModels(e, g).length <= RIMMAX * 1.3)
  const en = m.make(true).p; assert.equal(en.title, m.l[1]); assert.ok(!en.objs.some(o => /[ğışçöüĞİŞÇÖÜ]/.test(o.name)), en.objs.find(o => /[ğışçöüĞİŞÇÖÜ]/.test(o.name))?.name); assert.match(planSvg(k), /^<svg[^]*<\/svg>$/); assert.equal(JSON.stringify(readyMap(m.id)), JSON.stringify(p))
})

test('a ready winter map has no green trees among the dead ones, and a building of the game does not flood the street with light', () => {
  for (const m of READYMAPS) {
    const p = m.make(false).p
    if (!m.winter) for (const o of p.objs) if (o.t === 'plants' && ['leafy', 'mixed'].includes(o.d.mix) || o.t === 'edge') assert.ok(o.d.own?.length && !o.d.own.includes('fulltreea'), m.id)
    if (m.winter) for (const o of p.objs) if (o.t === 'plants' && o.d.mix === 'dead') assert.ok(o.d.own?.length && !o.d.own.includes('highsplittree'), m.id)
    for (const o of p.objs) if (o.d.b === 'stalingrad_5') assert.ok(o.d.glow <= 900, m.id)
  }
})
