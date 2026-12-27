import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { newProject } from '../src/core/defaults.ts'
import { ACTS, CONDS, EVENTS, ORIGACT, ORIGEV } from '../src/core/blocks.ts'
import { addReady } from '../src/core/ready.ts'
import { ORIG as O1 } from '../src/core/setpieces3.ts'
import { ORIG2 } from '../src/core/setpieces4.ts'
import type { Act } from '../src/core/schema.ts'
const ORIG = [...O1, ...ORIG2]
const run = fs.readFileSync(new URL('../game/_fe.gsc', import.meta.url), 'latin1')
test('the lists of the original missions name real blocks', () => { for (const k of ORIGEV) assert.ok(EVENTS[k], k); for (const k of ORIGACT) assert.ok(ACTS[k], k) })
test('the runtime has the new events and actions', () => { for (const f of ['e_did', 'e_idle', 'e_cleared', 'e_bashed', 'a_teach', 'a_handover', 'e_leapt', 'a_leapon', 'a_range', 'a_hurtme']) assert.match(run, new RegExp(`^${f} \\(`, 'm')) })
test('every setting a ready scene gives exists', () => {
  assert.ok(ORIG.length >= 14)
  const see = (l: Act[], id: string) => { for (const a of l) { const F = ACTS[a.t].f.map(f => f.k); for (const k of Object.keys(a.a)) assert.ok(F.includes(k), `${id} ${a.t}.${k}`); for (const f of ACTS[a.t].f) if (f.f === 'sel' && a.a[f.k] !== undefined) assert.ok(f.opts!.some(o => o[0] === a.a[f.k]), `${id} ${a.t}.${f.k}=${a.a[f.k]}`) } }
  for (const s of ORIG) for (const say of [(tr: string) => tr, (_: string, en: string) => en]) {
    const { p } = addReady(newProject(), s, [0, 0, 0], say), ids = new Set(p.objs.map(o => o.id))
    for (const e of p.events) { see(e.acts, s.id); for (const c of e.conds) assert.ok(CONDS[c.t], c.t); for (const f of EVENTS[e.on.t].f) { const v = e.on.a[f.k]; if (f.f === 'ref' && v && !/^[@#]/.test(v)) assert.ok(ids.has(v), `${s.id} ${e.name}`) } }
  }
})
test('nothing of a ready scene answers before the scene has begun', () => {
  for (const s of ORIG) { const { p, id } = addReady(newProject(), s, [0, 0, 0], tr => tr); for (const e of p.events) if (e.scene !== id && ['enter', 'idle', 'shot', 'used', 'blown'].includes(e.on.t)) assert.ok(e.conds.some(c => c.t === 'wassig'), `${s.id} ${e.name}`) }
})
