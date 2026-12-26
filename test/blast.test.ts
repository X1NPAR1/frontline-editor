import test from 'node:test'
import assert from 'node:assert/strict'
import { ACTS } from '../src/core/blocks.ts'
import { BLASTKEYS, blastKey, blasts, inSquare, junkKey, junkName, junkOf, killArea } from '../src/core/blast.ts'
import { defaults } from '../src/core/schema.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { build as compile } from '../src/core/compile.ts'
import { check } from '../src/core/check.ts'
import type { Assets } from '../src/core/compile.ts'
const NONE: Assets = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: n => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const make = (a: (x: any) => any, t = 'vshot') => {
  const p = newProject('x'), h = newObj(p, 'house', [0, 0, 0], 30), v = newObj(p, 'vehicle', [900, 0, 0], 180, { veh: 'tiger' }), g = newObj(p, 'mg', [0, 0, 150], 0), z = newObj(p, 'zone', [0, 0, 136], 0, { w: 160, l: 160, h: 110 }); p.objs.push(newObj(p, 'player', [0, -900, 0], 90), h, v, g, z)
  const e = newEvent(p); e.acts = [{ t, a: a({ h, v, g, z }) }]; p.events.push(e); return { p, h, v, g, z }
}
/** what stands away from the gun: nothing of the house stands around it */
const far = (h: any) => junkOf({ ...h, d: { ...h.d, guns: [[0, 0, 144]] } })
test('a shot without extras leaves nothing behind', () => { const { p } = make(q => ({ v: q.v.id, p: q.g.id })), c = compile(p, NONE); assert.ok(!/targetname" "fe_ruin_/.test(c.map)); assert.match(c.gsc, /a_vshot \([^)]*"r0"\)/); assert.match(c.gsc, /r\.fire = "";/); assert.match(c.gsc, /r\.die = "gun";/) })
test('chosen furniture gets a name, the rest stays part of the house', () => {
  const { p, h, z } = make(q => ({ v: q.v.id, p: q.g.id, gone: far(q.h).slice(0, 2).map(j => j.key), rub: true, fire: 'mid', kz: q.z.id })), J = far(h).slice(0, 2), c = compile(p, NONE)
  for (const j of J) { const n = junkName(j.key); assert.ok(c.gsc.includes(`"${n}"`), n); assert.ok(c.map.includes(`"targetname" "fe_${n}"`), n) }
  assert.match(c.map, /fe_ruin_r0/); assert.match(c.gsc, /r\.fn = 4;/); assert.ok(c.gsc.includes(`r.kz = "${z.id}"`)); assert.ok(c.gsc.includes(`level.fe_zone["${z.id}"]`)); assert.match(c.gsc, /fire\/firesmall/)
  assert.ok(!/undefined|NaN/.test(c.map))
})
test('every piece of a house has its own key', () => { const { h } = make(q => ({})), K = junkOf(h).map(j => j.key); assert.ok(K.length > 3); assert.equal(new Set(K).size, K.length); assert.equal(new Set(K.map(junkName)).size, K.length); assert.equal(junkKey(h, junkOf(h)[0].m), K[0]) })
test('settings left alone and settings written out are the same', () => { const d = defaults(ACTS.vshot.f), { p } = make(q => ({ v: q.v.id, p: 'o1' })); assert.equal(blastKey({ ...d, p: 'o1' }), blastKey(blasts(p)[0])); for (const k of BLASTKEYS) for (const t of ['vshot', 'ruin']) assert.ok(ACTS[t].f.some(f => f.k === k), t + k); const r = make(q => ({ p: q.g.id }), 'ruin'); assert.equal(blastKey({ ...defaults(ACTS.ruin.f), p: r.g.id }), blastKey(blasts(r.p)[0])) })
test('the deadly square stands on the floor behind the gun', () => { const { p, g } = make(q => ({})), k = killArea(p, g.id, '')!; assert.ok(k.o.p[0] < g.p[0]); assert.ok(k.o.p[2] < g.p[2] && k.o.p[2] >= 0) })
test('furniture that is no longer there is reported', () => { const { p } = make(q => ({ v: q.v.id, p: q.g.id, gone: [q.h.id + ':j:nothing@0,0,0'] })); assert.ok(check(p, NONE).some(i => /eşya artık orada yok/.test(i.m[0]))) })
test('everything in the square is found, what stands outside is not', () => {
  const { p, h, z } = make(q => ({ v: q.v.id, p: q.g.id, kz: q.z.id, kall: true })); z.p = [0, 0, 0]; z.d.w = z.d.l = 1200; const inn = newObj(p, 'prop', [200, 0, 0], 0, { model: 'crate_misc1' }), out = newObj(p, 'prop', [2000, 0, 0], 0, { model: 'crate_misc1' }); p.objs.push(inn, out)
  const q = inSquare(p, blasts(p)[0], o => o.p as any); assert.ok(q.gone.includes(inn.id)); assert.ok(!q.gone.includes(out.id)); assert.ok(q.gone.some(k => k.startsWith(h.id + ':j:'))); const c = compile(p, NONE); assert.match(c.gsc, /r\.kall = 1;/); assert.ok(c.map.includes(`"targetname" "fe_${inn.id}"`)); assert.ok(!c.map.includes(`"targetname" "fe_${out.id}"`))
})
test('no furniture of the house stands around a machine gun', () => { const { h } = make(q => ({})); assert.ok(far(h).length < junkOf(h).length); for (const j of far(h)) if (Math.abs(j.m.p[2] - 136) < 60) assert.ok(Math.hypot(j.m.p[0], j.m.p[1]) > 60, j.key) })
