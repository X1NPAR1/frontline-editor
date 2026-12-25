/** what the original missions do and ours must not leave out */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { nativeSounds } from '../src/core/compile.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
import { hush, needOf, newScene, putScene, warnOf, whenOf } from '../src/core/quick.ts'
const s = fs.readFileSync(path.join(import.meta.dirname, '../game/_fe.gsc'), 'latin1').replaceAll('\r', ''), fn = (n: string) => { const i = s.search(new RegExp(`^${n} ?\\([^)]*\\)\\s*\\{`, 'm')); assert.ok(i >= 0, n); return s.slice(i, s.indexOf('\n}\n', i)) }
test('Tiger and Panzer IV get the part of the game that fires', () => { assert.match(fn('setup_tiger'), /thread maps\\_tiger::shoot/); assert.match(fn('setup_panzeriv'), /thread maps\\_panzeriv::shoot/) })
test('the hatch, the shots and the grenade belong to the climb', () => {
  assert.match(fn('hatch_open'), /tigertank_hatchopencloseandrun_hatch/); assert.match(fn('hatch_open'), /fe_snd_hatch/); assert.match(fn('own_note'), /"fire"[\s\S]*"grenade attach"[\s\S]*"grenade throw"/); assert.match(fn('hunt_hit'), /thread hear/)
  assert.match(fn('a_tankhunt'), /turret_still/); assert.match(fn('a_tankhunt'), /fe_still = undefined/); assert.match(fn('tank_foe'), /fe_hunter/); assert.match(fn('mg_foe'), /fe_hunter/); assert.match(fn('hatch_org'), /tag_turret/)
})
test('everybody who gets a way into the house opens its doors, the man at the gun too', () => { const g = fn('a_garrison'); assert.match(g, /fe_way = 1/); assert.match(g, /way_mid/); assert.match(g, /post_doors \(o, all, skip\)/); assert.match(fn('post_doors'), /door_ahead/) })
test('sounds the game keeps for its own maps are taken along, the others are not doubled', () => {
  const row = (n: string, l: string) => `${n},,a.wav,1,,,,,,,,,,,${l},`, T: Record<string, string> = { 'vehicles/tiger': 'VEHICLEFILE\\lowIdleSnd\\tiger_idle_low\\turretSpinSnd\\spin\\turretWeapon\\big\\engineSndSpeed\\10', 'weapons/sp/big': 'WEAPONFILE\\fireSound\\bang' }, L: Record<string, string[]> = { tiger_idle_low: [row('tiger_idle_low', 'dawnville carride')], spin: [row('spin', '! burnville')], bang: [row('bang', 'berlin')] }
  assert.deepEqual(nativeSounds({ text: (n: string) => T[n] ?? null, alias: (n: string) => L[n] ?? null } as any, ['tiger', 'tiger', '']), ['tiger_idle_low', 'bang'])
})
test('a text nobody wrote is never shown', () => {
  const p = newProject(), z = newObj(p, 'zone', [0, 0, 0], 0, {}), h = newObj(p, 'house', [900, 0, 0], 0, {}), m = newObj(p, 'soldier', [0, 0, 0], 0, {}); p.objs.push(z, h, m)
  const c = newScene(p, 'A'); c.when = whenOf(z)!; c.need = [needOf(h, '0-0-1')!]; c.steps = [{ t: 'come', a: { u: m.id } }]; c.warn = warnOf(c.need[0], p)[0]; const q = putScene(p, c); assert.ok(q.events.some(e => e.id === c.id + 'w'))
  const r = hush(q); assert.ok(!r.events.some(e => e.id === c.id + 'w')); assert.equal(r.scenes![0].need.length, 1); const own = putScene(p, { ...c, warn: 'Kapıya koş!' }); assert.equal(hush(own), own)
})
