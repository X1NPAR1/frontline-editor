import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newProject, newObj, newEvent } from '../src/core/defaults.ts'
import { build as compile, gunIn } from '../src/core/compile.ts'
import { addReady } from '../src/core/ready.ts'
import { SCENES } from '../src/core/setpieces.ts'
import { groupOf } from '../src/ui/groups.ts'
import { KINDS } from '../src/core/schema.ts'
const NOGAME: any = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: (n: string) => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const cell = (gun: any, d: any = {}) => { const p = newProject(); const g = gun(p), e = newObj(p, 'soldier', [0, 0, 0], 0, { ai: 'ally_airborne_thompson', captive: true, cby: 'use', ...d }); p.objs.push(newObj(p, 'player', [0, -500, 0], 90), g, e); return { p, g, e, c: () => compile(p, NOGAME) } }
test('a weapon put on the map as an object is a weapon a man can take', () => {
  const prop = (x: number) => (p: any) => newObj(p, 'prop', [x, 60, 0], 0, { model: 'weapon_mp40' }); assert.equal(gunIn(prop(0)(newProject())), 'mp40'); assert.equal(gunIn({ t: 'prop', d: { model: 'xmodel/weapon_kar98' } }), 'kar98k'); assert.equal(gunIn({ t: 'prop', d: { model: 'crate_misc1' } }), '')
  const q = cell(prop(900)); q.e.d.cgun = q.g.id; const c = q.c(); assert.ok(c.gsc.includes(`c.gun = "${q.g.id}";`)); assert.ok(c.gsc.includes(`level.fe_gunname["${q.g.id}"] = "mp40";`)); assert.match(c.map, new RegExp(`"targetname" "fe_${q.g.id}"`))
  const near = cell(prop(80)).c(), far = cell(prop(900)).c(); assert.match(near.gsc, /c\.arm = "ground";/); assert.match(far.gsc, /c\.arm = "own";/)
})
test('the order to take a weapon knows which weapon it is', () => {
  const q = cell((p: any) => newObj(p, 'prop', [900, 60, 0], 0, { model: 'weapon_mp40' }), { captive: false }), v = newEvent(q.p); v.acts = [{ t: 'takegun', a: { u: q.e.id, o: q.g.id, then: '' } } as any]; q.p.events = [v]; assert.ok(q.c().gsc.includes(`level.fe_gunname["${q.g.id}"] = "mp40";`))
})
test('Price is helped up by a friend as in the castle', () => {
  const { p } = addReady(newProject(), SCENES.find(s => s.id === 'price')!, [0, 0, 0], a => a), c = compile(p, NOGAME), e = p.objs.find(o => o.d.captive)!; assert.match(c.gsc, /c\.scene = "price";/); assert.ok(c.gsc.includes(`c.help = "${e.d.chelp}";`)); assert.match(c.gsc, /c\.say1 = "fe_chateau_price_goodness";/); assert.ok(!/undefined|NaN/.test(c.gsc + c.map))
  assert.ok(!/c\.scene/.test(cell((p: any) => newObj(p, 'item', [0, 60, 0], 0, { item: 'mp40' })).c().gsc))
})
test('whether he is a prisoner is asked on the first page of a soldier', () => { for (const k of ['captive', 'cscene', 'cgun']) assert.equal(groupOf('soldier', KINDS.soldier.fields.find(f => f.k === k)! as any), 'gen') })
