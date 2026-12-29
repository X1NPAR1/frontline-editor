import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { ACTS } from '../src/core/blocks.ts'
import { WISHES } from '../src/core/wishes.ts'
import { ROAMIDLE, ROAMSEE, defaults, KINDS } from '../src/core/schema.ts'
const G = fs.readFileSync(new URL('../game/_fe.gsc', import.meta.url), 'latin1')
const body = (n: string) => G.slice(G.search(new RegExp(`^${n} ?\\(`, 'm'))).split(/^}/m)[0]
test('every choice of a free man is known to the game', () => {
  for (const [k] of ROAMIDLE) assert.ok(k === 'roam' || body('roam_calm').includes(`"${k}"`), k)
  for (const [k] of ROAMSEE) assert.ok(k === 'cover' || body('roam_fight').includes(`"${k}"`), k)
})
test('the action gives its settings in the order of the function', () => {
  assert.deepEqual(ACTS.roam.f.map(f => f.k), ['u', 'z', 'idle', 'see', 'out', 'look', 'lost', 'pace']); assert.match(G, /^a_roam \(u, z, idle, see, out, look, lost, pace\)/m)
  assert.match(G, /^roam_set \(z, idle, see, out, look, lost, pace\)/m)
})
test('its sentence says both halves', () => { const a = { ...defaults(ACTS.roam.f), idle: 'cover', see: 'charge', z: 'z1' }; const s = ACTS.roam.say!(a)!; assert.match(s[0], /en yakın siperde beklesinler, görünce koşup saldırsınlar/); assert.match(s[0], /\{z\}/) })
test('a soldier shows the questions only when he is free', () => { const F = KINDS.soldier.fields, on = (d: any) => F.filter(f => /^r(z|idle|see|out|look|lost|pace)$/.test(f.k) && f.show!(d)).map(f => f.k); assert.deepEqual(on({ task: 'hold' }), []); assert.deepEqual(on({ task: 'roam' }), ['rz', 'ridle', 'rsee', 'rlook', 'rlost', 'rpace']); assert.ok(on({ task: 'roam', rz: 'z1' }).includes('rout')) })
test('there is a ready wish', () => assert.ok(WISHES.some(w => w.id === 'roam')))
