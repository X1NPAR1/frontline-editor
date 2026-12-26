import test from 'node:test'
import assert from 'node:assert/strict'
import { TONE, TONESETS, alarmTones, hornParts, manyTones, toneOf, toneSay } from '../src/core/tones.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { build } from '../src/core/compile.ts'
import type { Assets } from '../src/core/compile.ts'
import { check } from '../src/core/check.ts'
const A: Assets = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: n => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const mission = (T: any[]) => { const p = newProject('x'), h = newObj(p, 'horn', [100, 0, 0], 45), a = newObj(p, 'alarm', [0, 0, 0], 0, { tones: T.map(q => toneOf(q(h))) }); p.objs.push(newObj(p, 'player', [0, -900, 0], 90), h, a); return { p, h, a } }
test('sounds of an alarm come from the pole, stop on time or on a signal', () => {
  const { p } = mission([(h: any) => ({ from: h.id, sec: 7 }), () => ({ snd: 'x', how: 'again', stop: 'both', sig: 'sus' }), () => ({ snd: 'y', how: 'once', sec: 9 })]), c = build(p, A).gsc
  assert.match(c, /t\.org = \(100(\.0+)?, 0(\.0+)?, 246/); assert.match(c, /t\.sec = 7;/); assert.match(c, /t\.sig = "sus";/); assert.match(c, /a\.tones\[2\] = "t2";/); assert.match(c, /t\.how = "once";[\s\S]*?t\.sec = 0;/)
})
test('an old siren becomes a sound', () => { const { p, a } = mission([]); a.d.siren = 12; delete a.d.tones; const m = manyTones(p), d = m.objs.find(o => o.t === 'alarm')!.d; assert.equal(d.siren, undefined); assert.equal(d.tones[0].sec, 12); assert.equal(alarmTones(a.d)[0].sec, 12); assert.equal(manyTones(m), m) })
test('ready sounds and words are complete', () => { for (const q of TONESETS) { const d = toneOf(q.d); assert.ok(TONE.every(f => d[f.k] !== undefined)); for (const s of ['sec', 'sig', 'both', 'never']) for (const l of toneSay({ ...d, stop: s }, i => i)) assert.ok(l && !/undefined/.test(l)) } })
test('the action and a missing sound', () => { const { p } = mission([() => ({ snd: '' })]); assert.ok(check(p, A).some(i => /Hangi ses/.test(i.m[0]))); const e = newEvent(p); e.acts = [{ t: 'tone', a: toneOf({ snd: 'z' }) }]; p.events.push(e); assert.match(build(p, A).gsc, /a_tone \("t\d"\)/) })
test('horns look away from the pole', () => { for (const look of ['mega', 'box']) for (const n of [1, 2, 4]) { const { p } = mission([]), o = newObj(p, 'horn', [0, 0, 0], 0, { look, n }), H = hornParts(o); assert.equal(H.props.length, n); assert.ok(H.props.every(m => m.p[2] < o.d.h && m.p.every(Number.isFinite))) } })
// a megaphone that is a misc_model next to any other model hangs the game while it loads the map
test('a megaphone is never a misc_model', () => { const { p } = mission([]), m = newObj(p, 'prop', [300, 0, 0], 0, { model: 'stalingrad_megaphone', solid: false }); p.objs.push(m); const t = build(p, A).map, E = t.match(/\{[^{}]*stalingrad_megaphone[^{}]*/g) ?? []; assert.equal(E.length, 3); assert.ok(E.every(e => /"script_model"/.test(e))) })
