import test from 'node:test'
import assert from 'node:assert/strict'
import { build as compile } from '../src/core/compile.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
import { LEAFY } from '../src/core/schema.ts'
const NOGAME: any = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: false }), alias: (n: string) => [n], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => ({ models: [], sounds: {} }), text: () => null, has: () => true }
const run = (line: string, pass: string) => { const p = newProject('t', 65), o = newObj(p, 'player', [0, -900, 0], 90, {}), w = newObj(p, 'wall', [0, 0, 0], 0, { line, pts: [[-300, 0], [300, 0]], h: 110, pass }); p.objs.push(o, w); const r = compile(p, NOGAME), near = r.ents[0].prims.filter((q: any) => q.faces && q.verts().every((v: number[]) => Math.abs(v[1]) < 60 && Math.abs(v[0]) < 330)) as any[]; return { r, sh: new Set(near.flatMap(b => b.faces.map((f: any) => f.sh))) } }
test('leaves can stop the player alone, nobody or everybody', () => {
  for (const line of ['card', 'bushes', 'hedge']) { assert.ok(LEAFY({ line }))
    const men = run(line, 'men').sh, all = run(line, 'all').sh, none = run(line, 'none').sh
    assert.ok(men.has('common/clipplayer') && !men.has('common/clip'), line + [...men]); assert.ok(!all.has('common/clipplayer') && !all.has('common/clip'), line + [...all]); assert.ok(none.has('common/clip'), line + [...none]) }
  assert.ok(!LEAFY({ line: 'stone' })); assert.ok(!run('stone', 'men').sh.has('common/clipplayer'))
})
test('a waypoint tells which way to look', () => { for (const look of [false, true]) { const p = newProject('t', 65); p.objs.push(newObj(p, 'player', [0, -900, 0], 90, {}), newObj(p, 'wp', [0, 0, 0], -90, { look })); assert.equal(/w\.look = 270;/.test(compile(p, NOGAME).gsc), look) } })
test('a hedge one walks through is drawn with a picture nobody bumps into', () => { const { r, sh } = run('hedge', 'men'); assert.equal(r.soft!.length, 1); assert.ok([...sh].some(s => s.startsWith('fe/soft_'))); assert.equal(run('hedge', '').r.soft!.length, 0) })
test('shrubs one walks through become copies without the shape the game has for them', () => {
  const names = (pass: string) => { const p = newProject('t', 65); p.objs.push(newObj(p, 'player', [0, -900, 0], 90, {}), newObj(p, 'wall', [0, 0, 0], 0, { line: 'bushes', pts: [[-300, 0], [300, 0]], dens: 300, pass })); const r = compile(p, { ...NOGAME, stops: () => true }); return { air: r.air!, m: r.ents.filter(e => e.k.classname === 'misc_model').map(e => String(e.k.model)) } }
  for (const pass of ['men', 'all']) { const { air, m } = names(pass); assert.ok(air.length && m.length); assert.ok(m.every(n => n.startsWith('xmodel/fe_air_')), m[0]) } const q = names('none'); assert.equal(q.air.length, 0); assert.ok(q.m.length && !q.m.some(n => n.includes('fe_air')))
})
test('close behind a place to jump there is a point, and none on it, also with shrubs around', () => {
  const p = newProject('t', 65), at = (x: number, y: number) => [x, y, 0] as [number, number, number], h = newObj(p, 'climb', at(0, 0), 180, { how: 'jump_down_96' }); p.objs.push(newObj(p, 'player', at(-900, 0), 0, {}), h, newObj(p, 'wall', at(44, 0), 0, { line: 'bushes', pts: [[0, -200], [0, 200]], dens: 300, pass: 'none' })); p.objs.push(newObj(p, 'relief', at(500, 0), 180, { hops: [h.id] }))
  const r = compile(p, NOGAME), D = r.ents.filter(e => e.k.classname === 'node_pathnode').map(e => String(e.k.origin).split(' ').map(Number)).map(o => Math.hypot(o[0], o[1])); assert.ok(D.every(d => d >= 28), String(Math.min(...D))); assert.ok(D.some(d => d < 105), String(Math.min(...D)))
})
