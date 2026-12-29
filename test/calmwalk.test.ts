import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { ACTS } from '../src/core/blocks.ts'
import { PACES } from '../src/core/schema.ts'
const gsc = fs.readFileSync(new URL('../game/_fe.gsc', import.meta.url), 'latin1').replace(/\r/g, '')
const fn = (n: string) => { const i = gsc.indexOf(`\n${n}`); return gsc.slice(i, gsc.indexOf('\n}', i)) }
test('an order to walk keeps the way of walking of the soldier', () => { const w = fn('walk (id, pace, quiet)'); assert.ok(w.includes('p = self.fe_unit.gait')); assert.ok(w.indexOf('fe_unit.gait;') < w.indexOf('p = w.pace')) })
test('a man who holds his fire holds it against everybody', () => { const s = fn('spare_player()'); assert.ok(s.indexOf('self.fe_unit.calm') < s.indexOf('self.pacifist = false')) })
test('a calm man keeps his walk when he knows of an enemy', () => assert.ok(fn('gait (p)').includes('walk_combatanim = level.fe_gait[p]')))
test('the order offers every way of walking', () => assert.equal(ACTS.go.f.find(f => f.k === 'pace')!.opts!.length, PACES.length + 1))
