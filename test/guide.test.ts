import test from 'node:test'
import assert from 'node:assert/strict'
import { firstProject } from '../src/core/defaults.ts'
import { guideProject } from '../src/core/sample.ts'
import { linksOf } from '../src/core/flow.ts'
import { STEPS, doneStep } from '../src/core/quick.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
test('the sample mission of the guide has something for every page, in both languages', () => {
  for (const en of [false, true]) { const p = guideProject(en), ids = new Set([...p.objs, ...p.events, ...p.talks].map(o => o.id)); assert.equal(ids.size, p.objs.length + p.events.length + p.talks.length); for (const t of ['player', 'house', 'soldier', 'vehicle', 'zone']) assert(p.objs.some(o => o.t === t), t)
    assert(p.scenes![0].steps.every(s => STEPS[s.t] && doneStep(s))); assert(p.scenes![0].steps.some(s => s.t === 'wait')); assert(linksOf(p).length); for (const e of p.events) { assert(EVENTS[e.on.t], e.on.t); for (const a of e.acts) assert(ACTS[a.t], a.t) }
    assert.equal(/[ğışçöüİ]/.test(JSON.stringify([p.title, p.objs.map(o => o.name), p.talks, p.events.filter(e => !e.scene).map(e => e.name)])), !en) }
})
test('a new mission can be played at once: the player stands on it', () => { const p = firstProject(); assert.deepEqual(p.objs.map(o => o.t), ['player']); assert(p.next > 1) })
