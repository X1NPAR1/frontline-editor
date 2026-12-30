import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { buildHouse } from '../src/core/house.ts'
import { outerFaces, sealed, shutOff } from '../src/core/shutoff.ts'
import { SCN, figures, stays } from '../src/core/scenes.ts'
import { expand } from '../src/core/extra.ts'

const A: any = { building: () => null }, d0 = structuredClone(PRESET_HOUSES.find(h => h.id === 'de_hill')!.d), put = (d: any) => { const p = newProject('x'), o = newObj(p, 'house', [0, 0, 0], 0, { ...d0, noin: false, dkind: 'locked', ...d }); p.objs.push(o); return { p, o } }
test('a house nobody can get into has no inside in the game, one with an open door keeps it', () => {
  const a = put({}); assert.ok(shutOff(a.p, A).has(a.o.id)); assert.equal(sealed(a.p, A).objs.find(o => o.id === a.o.id)!.d.noin, true); assert.equal(a.o.d.noin, false)
  const b = put({ dkind: 'open' }); assert.equal(shutOff(b.p, A).size, 0); assert.equal(sealed(b.p, A), b.p)
  assert.equal(shutOff(put({ seal: false }).p, A).size, 0)
  for (const id of ['ru_ruin2', 'uk_guard', 'ru_shed']) { const p = newProject('x'); p.objs.push(newObj(p, 'house', [0, 0, 0], 0, { ...PRESET_HOUSES.find(h => h.id === id)!.d, noin: false, dkind: 'open' })); assert.equal(shutOff(p, A).size, 0, id) }
})
test('what the author put inside and what an event uses keeps the inside', () => {
  const a = put({}); a.p.objs.push(newObj(a.p, 'soldier', [20, 20, 0], 0, {})); assert.equal(shutOff(a.p, A).size, 0)
  const b = put({}); b.p.events = [{ id: 'e1', name: '', on: { t: 'start', a: {} }, repeat: false, enabled: true, delay: 0, any: false, conds: [], acts: [{ t: 'door', a: { o: b.o.id + ':0-0-1' } }], x: 0, y: 0 }] as any; assert.equal(shutOff(b.p, A).size, 0)
  const c = put({}); c.p.objs.push(newObj(c.p, 'soldier', [900, 0, 0], 0, {})); assert.equal(shutOff(c.p, A).size, 1)
})
test('the editor draws a house for show without its rooms', () => { const o = put({ noin: true }).o, P = buildHouse(o).prims, n = (l: any[]) => l.reduce((s, b) => s + b.faces.filter((f: any) => !/^(common|sky)\//.test(f.sh)).length, 0); const Q = outerFaces(o, P); assert.equal(Q.length, P.length); assert.ok(n(Q) < n(P) * .8); const r = { ...o, d: { ...o.d, roof: 'none' } }; assert.equal(outerFaces(r, P), P) })
test('men who hang are figures; the wounded go on when they are shot, guards jump up', () => {
  assert.ok(figures('tree') && figures('church') && !figures('chess')); const st = (id: string) => { const S = SCN.find(s => s.id === id)!; return stays(S, S.roles.map(r => r.ai)) }
  for (const id of ['lying', 'medic1', 'medic2', 'carry_us', 'fear', 'shouter', 'sit']) assert.ok(st(id), id); for (const id of ['mortar', 'chess', 'relief', 'ease', 'choke']) assert.ok(!st(id), id)
  const p = newProject('x'); p.objs.push(newObj(p, 'live', [0, 0, 0], 0, { scn: 'tree' })); const m = expand(p).objs.filter(o => o.id.endsWith('_r0')); assert.equal(m[0].t, 'live')
})
