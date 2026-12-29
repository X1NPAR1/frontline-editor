import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { setGround, setSeason, winterFace, winterMan, winterModel, winterObj, winterPrims, winterProject, winterTerrain, SNOW } from '../src/core/season.ts'
import { NATIONS, byNation, nationOf } from '../src/core/nations.ts'
import { box } from '../src/core/mapfile.ts'
import { Ground, copyName, splitGround, terrainPatches } from '../src/core/world.ts'
import { ownFile } from '../src/core/pipeline.ts'

test('winter is only a look: summer brings everything back', () => {
  const p = newProject('t'); p.objs.push(newObj(p, 'road', [0, 0, 0], 0, { line: 'dirtroad', pts: [[0, 0], [500, 0]] })); const a = JSON.stringify(p), w = setSeason(p, 'winter')
  assert.equal(w.season, 'winter'); assert.notEqual(w.env.sky, p.env.sky); assert.deepEqual(w.objs, p.objs); assert.equal(JSON.stringify(p), a); assert.deepEqual(JSON.parse(JSON.stringify(setSeason(w, ''))), JSON.parse(a))
  const own = { ...w, env: { ...w.env, fog: 1234 } }; assert.equal(setSeason(own, '').env.fog, 1234) // weather changed by hand stays
})
test('snow as the ground of the map brings winter, any other ground ends it and the old one is remembered', () => {
  const p = newProject('t'), g = p.terrain.paint[0], w = setGround(p, SNOW, false); assert.equal(w.season, 'winter'); assert.equal(setSeason(w, '').terrain.paint[0], g); const d = setGround(w, 'normandy/ground/dirt@ground2', true); assert.equal(d.season, undefined); assert.equal(d.terrain.paint[0], 'normandy/ground/dirt@ground2')
})
test('a mission without winter is not touched', () => { const p = newProject('t'); assert.equal(winterProject(p, () => true), p) })
test('roads, roofs, walls, trees and things get their winter looks', () => {
  const o = (d: any) => newObj(newProject('t'), 'road', [0, 0, 0], 0, { pts: [[0, 0], [9, 0]], ...d }); assert.match(winterObj(o({ line: 'dirtroad' })).d.tex, /snow/); assert.match(winterObj(o({ line: 'stoneroad' })).d.tex, /snow@road/)
  assert.match(winterFace('normandy/roof/brick@tileroof1', .7), /snow@rooftop/); assert.equal(winterFace('normandy/floors/wood@barnboard1', 1), 'normandy/floors/wood@barnboard1'); assert.equal(winterFace('normandy/walls/paper@fleur_wcoldpapr1', 0), 'normandy/walls/paper@fleur_wcoldpapr1'); assert.equal(winterFace('common/caulk', 1), 'common/caulk')
  assert.equal(winterModel('grasstuft'), null); assert.equal(winterModel('fulltreea'), 'tree_wintertree2'); assert.equal(winterModel('sandbags_long'), 'sandbags_long_winter'); assert.equal(winterModel('table'), 'table')
  const b = box(0, 0, 0, 64, 64, 64, 'normandy/walls/brick@redbrick1'), w = winterPrims([b]); assert.ok(w[0].faces.some(f => f.sh === SNOW)); assert.ok(b.faces.every(f => !/snow/.test(f.sh)))
})
test('men get the uniform with the same weapon only when the game has it', () => {
  const H = ['axis_snow_wehrmacht_soldier_kar98k', 'ally_airborne_snow_garand', 'ally_russianarmy_snow_mosin', 'ally_british_snowcommando_sten'], has = (n: string) => H.includes(n)
  assert.equal(winterMan('axis_wehrmacht_soldier_kar98k', has), H[0]); assert.equal(winterMan('ally_airborne_garand_82nd', has), H[1]); assert.equal(winterMan('ally_russianarmy_recruit_mosin', has), H[2]); assert.equal(winterMan('ally_british_commando_sten', has), H[3]); assert.equal(winterMan('axis_kriegsmarine_officer', has), 'axis_kriegsmarine_officer')
})
test('every soldier type is in exactly one group', () => {
  const l = ['ally_airborne_garand', 'ally_airborne_snow_garand', 'ally_british_officer_sten', 'ally_britishairborne_sten', 'ally_disguised_mp40', 'ally_russian_tankcrew_mosin', 'ally_russianarmy_mosin', 'ally_something'].map(id => ({ id })), G = byNation(l, 'allies'); assert.equal(G.flatMap(g => g.l).length, l.length); assert.deepEqual(G.map(g => g.n.id), ['us', 'uk', 'su', 'other']); assert.equal(nationOf('axis_snow_waffen_soldier_mp40'), 'waffen'); assert.equal(new Set(NATIONS.map(n => n.id)).size, NATIONS.length)
})
test('two kinds of snow keep names of their own when the ground is split', () => {
  const p = newProject('t', 97); p.season = 'winter'; p.terrain.h = p.terrain.h.map((_, i) => 30 * Math.sin(i)); p.terrain.paint = [p.terrain.paint[0], 'normandy/ground/a_grass1b']; p.terrain.w = [p.terrain.h.map(() => 120)]
  const asked = new Set<string>(); splitGround(terrainPatches({ ...p, terrain: winterTerrain(p.terrain) }, new Ground(p)), (sh, k) => { asked.add(sh); return 'fe/' + copyName(sh) + '_g' + k }); assert.notEqual(copyName('belgium/ground/snow@1024lightfill'), copyName('belgium/ground/snow_1024lightfill')); assert.equal(new Set([...asked].map(copyName)).size, asked.size)
})
test('the file with the looks of the ground changes its name with its content', () => { const a = ownFile('fe_ground', 'a'), b = ownFile('fe_ground', 'b'); assert.notEqual(a.name, b.name); assert.equal(ownFile('fe_ground', 'a').name, a.name); assert.match(a.name, /^scripts\/fe_ground_[0-9a-f]{8}\.shader$/) })
