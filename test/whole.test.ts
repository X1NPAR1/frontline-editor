import test from 'node:test'
import assert from 'node:assert/strict'
import { readGsc } from '../src/core/gscread.ts'
import { change, insert, outline, restoreFn, toggle, viewOf } from '../src/core/gscview.ts'
import type { Card, Step } from '../src/core/gscview.ts'
import { cleanText, gameTexts, setText, textFiles } from '../src/core/strings.ts'

// written for this test, nothing of it comes from the game
const SRC = `#include maps\\_utility;
main()
{
	maps\\_load::main();
	level thread gate();
	objective_add (1, "active", &"DEMO_FIND", (10, 20, 30));
	wait (3);
	musicplay ("demo_music");
	level notify ("go");
}

gate()
{
	trig = getent ("gate_trigger", "targetname");
	trig waittill ("trigger");
	level.flag["gate"] = true;
	if (level.flag["late"])
		wait 2;
	else
	{
		level.player giveweapon ("colt");
	}
	thread helper ();
}

helper()
{
	level waittill ("go");
	for (;;)
	{
		level waittill ("again");
		wait (0.5);
	}
}
`
const F = 'maps/demo.gsc', view = (t = SRC) => viewOf([{ f: F, text: t }]), flat = (L: Step[]): Step[] => L.flatMap(s => [s, ...flat(s.kids ?? []), ...flat(s.other ?? [])]), all = (C: Card[]) => C.flatMap(c => flat(c.steps).map(s => ({ c, s })))

test('a script becomes cards: start, a zone, signals', () => {
  const v = view(), k = v.cards.map(c => c.when.k); assert.equal(readGsc(SRC).bad.length, 0); assert.ok(k.includes('start') && k.includes('zone') && k.includes('signal'), String(k))
  const z = v.cards.find(c => c.when.k === 'zone')!; assert.deepEqual(z.when.refs, [{ k: 'targetname', v: 'gate_trigger' }]); assert.ok(v.cards.some(c => c.again)); assert.equal(v.goals[0].ref, 'DEMO_FIND'); assert.deepEqual(v.goals[0].at, [10, 20, 30]); assert.equal(v.music[0].v, 'demo_music')
  const s = v.signals.find(q => q.name === 'go')!; assert.equal(s.from.length, 1); assert.equal(s.to.length, 1)
})
test('the outline shows every part once, the start first', () => {
  const v = view(), o = outline(v, () => true); assert.equal(o.length, v.cards.length); assert.equal(new Set(o.map(q => q.c.id)).size, o.length); assert.equal(o[0].c.when.k, 'start'); assert.ok(o.some(q => q.d > 0))
})
test('a value is written at its own place and nowhere else', () => {
  const w = all(view().cards).find(q => q.s.edits.some(e => e.v === '3'))!, t = change(SRC, w.s.edits[0], '7.5'); assert.equal(t, SRC.replace('wait (3)', 'wait (7.5)')); assert.equal(change(SRC, w.s.edits[0], 'abc'), SRC)
  const m = all(view().cards).find(q => q.s.fn === 'musicplay')!, u = change(SRC, m.s.edits[0], 'x"y'); assert.equal(u, SRC.replace('demo_music', 'xy')); assert.equal(readGsc(u).bad.length, 0)
})
test('a step is switched off and on again without a trace', () => {
  const s = all(view().cards).find(q => q.s.fn === 'musicplay')!.s, off = toggle(SRC, s); assert.equal(readGsc(off).bad.length, 0); const b = all(view(off).cards).find(q => q.s.off)!.s; assert.equal(toggle(off, b), SRC)
})
test('something new goes right behind a step, and one function goes back to the original', () => {
  const s = all(view().cards).find(q => q.s.fn === 'musicplay')!.s, t = insert(SRC, s, 'level notify ("mine");'); assert.match(t, /musicplay \("demo_music"\);\n\tlevel notify \("mine"\);\n\tlevel notify \("go"\);/); assert.ok(view(t).signals.some(q => q.name === 'mine'))
  const both = t.replace('wait (0.5)', 'wait (9)'); const r = restoreFn(both, SRC, 'main'); assert.ok(!r.includes('"mine"') && r.includes('wait (9)')); assert.equal(restoreFn(r, SRC, 'helper'), SRC)
})
const TAB = 'VERSION "1"\r\n\r\nREFERENCE           FIND\r\nLANG_ENGLISH        "Find it."\r\n\r\nREFERENCE           FIND2\r\nLANG_ENGLISH        "Second."\r\n\r\nENDMARKER\r\n'
test('a text of the game is changed in a copy of its table', () => {
  const fs = { list: () => ['localizedstrings/english/demo.str', 'localizedstrings/english/fealarm.str'], text: () => TAB }; assert.deepEqual(gameTexts(fs), { lang: 'english', all: { DEMO_FIND: 'Find it.', DEMO_FIND2: 'Second.' } })
  assert.equal(setText(TAB, 'find', 'New "one"\nhere'), TAB.replace('Find it.', "New 'one' here")); assert.equal(setText(TAB, 'none', 'x'), TAB); assert.equal(cleanText(' a\n b '), 'a b')
  const r = textFiles(fs, { DEMO_FIND2: 'Changed', DEMO_NO: 'x' }); assert.deepEqual(r.lost, ['DEMO_NO']); assert.deepEqual(r.files, [{ name: 'localizedstrings/english/demo.str', text: TAB.replace('Second.', 'Changed') }])
})
