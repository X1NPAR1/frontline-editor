import test from 'node:test'
import assert from 'node:assert/strict'
import { bodOf, cellarOf, setCellar } from '../src/core/cellar.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
import { listDoors, putDoor } from '../src/core/doors.ts'
import { buildHouse, pitOf } from '../src/core/house.ts'
import { Xf } from '../src/core/mapfile.ts'
import { fullPlan, hatchClash, needStair, planIssues } from '../src/core/planedit.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { houseNet } from '../src/core/ways.ts'

const house = (d: any) => newObj(newProject(), 'house', [0, 0, 0], 0, { noin: false, ...d }), at = (id: string) => structuredClone(PRESET_HOUSES.find(h => h.id === id)!.d)
void Xf
test('every ready building can have a cellar of both kinds', () => {
  for (const q of PRESET_HOUSES) for (const bod of ['stairs', 'hatch']) for (const drawn of [false, true]) {
    let o = house({ ...structuredClone(q.d), noin: false, bod }); if (drawn) o = needStair({ ...o, d: { ...o.d, plan: o.d.plan ?? fullPlan(o) } }); const p = pitOf(o)!, h = buildHouse(o), w = `${q.id} ${bod} ${drawn}`
    assert.ok(p, w); assert.ok(h.prims.every(b => b.verts().length >= 4), w); assert.deepEqual(planIssues(cellarOf(o, p)), [], w)
    assert.ok(h.nodes.some(n => n[2] < -100), w); const D = h.doors.map(d => d.key); assert.equal(D.includes('h-0-0'), p.kind === 'hatch', w); assert.equal(D.includes('bi-0-900'), p.kind === 'stairs', w)
    const deep = h.nodes.filter(n => n[2] < -100).length, lost = houseNet(o, h).lost.filter(n => n[2] < -100).length; assert.ok(lost < deep / 2, w + ' ' + lost + '/' + deep)
  }
})
test('nothing solid stands on the stairs or in the hatch', () => {
  for (const id of ['de_farm', 'ru_works', 'us_hotel', 'bk_under', 'bk_hatch', 'ru_izba']) for (const bod of ['stairs', 'hatch']) { const o = house({ ...at(id), noin: false, bod }), p = pitOf(o)!, r = p.rect, h = buildHouse(o)
    const B = h.prims.filter(b => !/ladder|blackpipe/.test(b.faces[0].sh)).map(b => { const v = b.verts(); return [0, 1, 2].map(k => [Math.min(...v.map(q => q[k])), Math.max(...v.map(q => q[k]))]) })
    // straight above the hole there is nothing at floor height
    for (const [x, y] of [[(r[0] + r[2]) / 2, (r[1] + r[3]) / 2], [r[0] + 6, r[1] + 6], [r[2] - 6, r[3] - 6]]) if (p.kind === 'hatch') assert.ok(!B.some(b => x > b[0][0] && x < b[0][1] && y > b[1][0] && y < b[1][1] && b[2][1] > -130 && b[2][0] < 70), id + ' ' + bod) }
})
test('without a cellar a house stays as it was', () => { for (const id of ['de_farm', 'us_hotel', 'bk_command']) { const o = house(at(id)); assert.equal(bodOf(o), ''); assert.ok(buildHouse(o).prims.every(b => b.verts().every(v => v[2] > -100))) } assert.equal(bodOf(house({ ...at('de_farm'), noin: true, bod: 'hatch' })), '') })
test('changes in the cellar are kept in the house', () => {
  let o = house({ ...at('de_farm'), bod: 'stairs' }), p = { ...newProject(), objs: [o] }; const n = listDoors(o).filter(d => d.key.startsWith('b')); assert.ok(n.some(d => d.key === 'bi-0-900'))
  p = putDoor(p, o.id, 'bi-0-900', 'locked'); o = p.objs[0]; assert.equal(listDoors(o).find(d => d.key === 'bi-0-900')!.kind, 'locked'); assert.equal(buildHouse(o).doors.find(d => d.key === 'bi-0-900')!.kind, 'locked'); assert.equal(o.d.dset?.['bi-0-900'], undefined)
  o = setCellar(o, pitOf(o), { style: 'brick' }); assert.equal(cellarOf(o, pitOf(o)).d.style, 'brick'); assert.equal(o.d.style, at('de_farm').style); assert.ok(o.d.base.plan.floors[0].walls.every((w: any) => w.id < 900)); assert.equal(listDoors(o).find(d => d.key === 'bi-0-900')!.kind, 'locked')
})
test('a small house gets the hatch, a drawn one gets its stairs', () => { assert.equal(bodOf(house({ w: 240, l: 200, bod: 'stairs' })), 'hatch'); const o = house({ w: 480, l: 352, fl: 1, bod: 'stairs' }), q = needStair({ ...o, d: { ...o.d, plan: { ...fullPlan(o), stair: null } } }); assert.equal(pitOf(q)!.kind, 'stairs') })
test('a hatch in a wall is reported', () => { const o = house({ w: 480, l: 352, fl: 1, rooms: 1, bod: 'hatch' }); assert.equal(hatchClash(o), null); let n = 0; for (let x = -200; x <= 200; x += 20) if (hatchClash({ ...o, d: { ...o.d, bodx: x, body: 0 } })) n++; assert.ok(n > 1 && n < 21, String(n)) })
test('the railing of the stairs can be left out', () => {
  for (const id of ['us_hotel', 'ru_works', 'bk_under']) { const d = at(id), a = buildHouse(house(d)), b = buildHouse(house({ ...d, srail: false })); assert.ok(b.prims.length < a.prims.length - 5, id); assert.deepEqual(b.nodes, a.nodes, id)
    assert.equal(buildHouse(house({ ...d, srail: true })).prims.length, a.prims.length, id) }
})
