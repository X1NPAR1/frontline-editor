import test from 'node:test'
import assert from 'node:assert/strict'
import { NATIONS, addSave, nationOf, saves, setNation, setZoneSave, zoneSave } from '../src/core/player.ts'
import { WEAPONS, build } from '../src/core/compile.ts'
import type { Assets } from '../src/core/compile.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
const A: Assets = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: n => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const map = () => { const p = newProject('x'); p.objs.push(newObj(p, 'player', [0, -900, 0], 90)); return p }
test('the army of the player', () => {
  const p = map(); assert.equal(nationOf(p), 'us'); assert.doesNotMatch(build(p, A).gsc, /_loadout::/)
  const b = setNation(p, 'uk'), g = build(b, A).gsc; assert.deepEqual(b.start.weapons, NATIONS.uk.weapons); assert.match(g, /_loadout::setup_british/); assert.match(g, /level\.campaign = "british"/); assert.match(g, /precachemodel \("xmodel\/viewmodel_hands_british_air"\)/); assert.match(g, /giveweapon \("mk1britishfrag"\)/)
  assert.match(build(setNation(b, 'ru'), A).gsc, /_loadout::setup_russian/); assert.deepEqual(setNation({ ...p, start: { ...p.start, weapons: ['bren'] } }, 'ru').start.weapons, ['bren'])
  for (const n of Object.values(NATIONS)) for (const w of n.weapons) assert.ok(WEAPONS.some(q => q[0] === w), w)
})
test('saves at a zone, on a signal and by the switch of a zone', () => {
  let p = map(); const z = newObj(p, 'zone', [0, 0, 0]); p.objs.push(z); p = setZoneSave(p, z.id, true); assert.ok(zoneSave(p, z.id)); assert.equal(setZoneSave(p, z.id, true), p); p = addSave(p, 'signal', { name: 'sus' }); assert.equal(saves(p).length, 2)
  assert.equal(build(p, A).gsc.match(/a_save \(\)/g)?.length, 2); p = setZoneSave(p, z.id, false); assert.equal(saves(p).length, 1); assert.equal(zoneSave(p, z.id), undefined)
})
