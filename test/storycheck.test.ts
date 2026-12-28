import test from 'node:test'
import assert from 'node:assert/strict'
import { applyFix, fix } from '../src/core/fixes.ts'
import { slips } from '../src/core/storycheck.ts'
import { eventsOf, thingsOf } from '../src/core/evrefs.ts'
import { firstProject, newEvent, newObj } from '../src/core/defaults.ts'
import type { Act, Project } from '../src/core/schema.ts'
const act = (t: string, a: Record<string, any>): Act => ({ t, a })
function base() {
  const p: Project = { ...firstProject('t'), events: [] }; p.objs = [...p.objs]; const man = (ai: string, d: Record<string, any>) => { const o = newObj(p, 'soldier', [0, 0, 0], 0, { ai, ...d }); p.objs.push(o); return o }
  const a = [0, 1, 2].map(() => man('ally_airborne_garand', { task: 'squad', group: 'ekip' })), g = [0, 1].map(i => man('axis_wehrmacht_soldier_kar98', { group: 'okul', start: 'event', count: 4 + i }))
  const ev = (on: string, oa: any, acts: Act[], name = '') => { const e = newEvent(p, on, oa, name); e.acts = acts; p.events.push(e); return e }
  return { p, a, g, ev, man }
}
const kinds = (p: Project) => slips(p).map(s => s.k)
test('a squad sent to cover and never called back; the button lets it follow after the fight', () => {
  const { p, ev } = base(), e = ev('enter', { u: '@player', z: '' }, [act('cover', { u: '#ekip', near: true })]), d = ev('dead', { u: '#okul' }, [act('objdone', { n: 1 })])
  assert.deepEqual(kinds(p), ['follow']); const q = applyFix(p, fix('follow'), { ev: e.id }); assert.deepEqual(kinds(q), []); assert.equal(q.events.find(x => x.id === d.id)!.acts.at(-1)!.t, 'follow')
  const alone = { ...p, events: [e] }, r = applyFix(alone, fix('follow'), { ev: e.id }); assert.equal(r.events.length, 2); assert.equal(r.events[1].on.t, 'settled'); assert.deepEqual(kinds(r), [])
})
test('the man outside of the group is found and taken in', () => {
  const { p, ev, man } = base(), m = man('ally_airborne_bar', { task: 'squad', group: '' }), e = ev('start', {}, [act('follow', { u: '#ekip', t: '@player' })])
  const s = slips(p); assert.equal(s.length, 1); assert.equal(s[0].obj, m.id); assert.deepEqual(kinds(applyFix(p, fix('squad'), { ev: e.id, obj: m.id })), [])
  const { p: q, ev: ev2 } = base(); ev2('start', {}, [act('follow', { u: '@allies', t: '@player' })]); assert.deepEqual(kinds(q), [])
})
test('all dead waits for those who come later', () => {
  const { p, g, ev } = base(); ev('enter', {}, [act('spawn', { u: g[0].id })], 'bir'); ev('enter', {}, [act('spawn', { u: g[1].id })], 'iki'); const e = ev('dead', { u: '#okul' }, [act('objdone', { n: 1 })])
  assert.deepEqual(kinds(p), ['yet']); const q = applyFix(p, fix('yet'), { ev: e.id }), n = q.events.find(x => x.id === e.id)!; assert.equal(n.conds.length, 2); assert.ok(n.conds.every(c => c.t === 'done')); assert.deepEqual(kinds(q), [])
  const { p: r, ev: e3 } = base(); e3('enter', {}, [act('spawn', { u: '#okul' })]); e3('dead', { u: '#okul' }, [act('objdone', { n: 1 })]); assert.deepEqual(kinds(r), [])
})
test('the last speech gathers the squad; too many men at once are named', () => {
  const { p, a, ev, man } = base(); p.talks = [{ id: 'k1', name: 'son', lines: [{ who: a[0].id, sound: '', text: 'x', anim: '', look: '', pause: 0, secs: 0 }] }]; const e = ev('dead', { u: '#okul' }, [act('talk', { t: 'k1' }), act('win', {})])
  assert.deepEqual(kinds(p), ['ring']); const q = applyFix(p, fix('ring'), { ev: e.id }); assert.deepEqual(q.events[0].acts.map(x => x.t), ['circle', 'talk', 'win']); assert.deepEqual(kinds(q), [])
  const b = man('axis_wehrmacht_soldier_kar98', { start: 'event', count: 30 }); ev('enter', {}, [act('spawn', { u: b.id })]); assert.ok(kinds(p).includes('crowd'))
})
test('which events speak of a thing, and which things an event is about', () => {
  const { p, a, g, ev } = base(), e = ev('dead', { u: '#okul' }, [act('go', { u: a[0].id, w: '' })]), f = ev('start', {}, [act('follow', { u: '#ekip', t: '@player' })])
  assert.deepEqual(thingsOf(p, e).sort(), [a[0].id, g[0].id, g[1].id].sort()); assert.deepEqual([...eventsOf(p, [a[1].id])], [f.id]); assert.equal(eventsOf(p, [a[0].id]).size, 2); assert.equal(eventsOf(p, []).size, 0)
})
