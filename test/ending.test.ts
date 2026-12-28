import test from 'node:test'
import assert from 'node:assert/strict'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { build } from '../src/core/compile.ts'
import { INKH, INKW, endOf, inkTga, openInk, packInk, setEnd, setScreen } from '../src/core/ending.ts'
const A: any = { text: () => null, alias: (n: string) => [`${n},1,x.wav,1,1,1,1,100,900,auto,,,,,,`], hasAnim: () => true, piece: () => null, bsp: () => null, animTree: () => '', image: () => ({}), hasAlias: () => true, shaders: new Map(), windows: () => [], body: () => null, twin: () => null }
const base = () => { const p = newProject('Sefer', 65); p.objs.push(newObj(p, 'player', [0, 0, 0], 0, {})); return p }
test('the name of a mission survives as a picture', () => {
  const a = new Uint8Array(INKW * INKH); for (let i = 0; i < a.length; i++) a[i] = i % 97 < 9 || i > 20000 && i < 20700 ? (i * 31 % 16) * 17 : 0; const t = packInk(a); assert.deepEqual(openInk(t), a); assert.deepEqual(openInk(packInk(new Uint8Array(INKW * INKH))), new Uint8Array(INKW * INKH)); assert.deepEqual(openInk(packInk(new Uint8Array(INKW * INKH).fill(255))), new Uint8Array(INKW * INKH).fill(255)); const g = inkTga(t); assert.equal(g.length, 18 + 1024 * 128 * 4); assert.equal(g[12] | g[13] << 8, 1024)
})
test('settings of the end leave nothing behind when they are empty', () => { const p = base(), q = setEnd(setScreen(p, 'die', { text: 'x' }), { next: 'b', keep: true }); assert.deepEqual(endOf(q), { die: { text: 'x' }, next: 'b', keep: true }); assert.deepEqual(setEnd(setScreen(q, 'die', { text: '' }), { next: '', keep: false }).start, p.start) })
test('the next mission, the weapons and the pictures are in the script', () => {
  const p = setEnd(setScreen(setScreen(base(), 'die', { text: 'Söz', pic: 'pic:a.jpg' }), 'won', { pic: 'levelshots/berlin.dds' }), { next: 'gorev2', keep: true, name: 'Ad', ink: packInk(new Uint8Array(INKW * INKH)) }), b = build(p, A), s = b.gsc
  assert.match(s, /level\.fe_next = "gorev2"/); assert.match(s, /level\.fe_carry = 1/); assert.match(s, /cg_deadscreen_backdrop", "levelshots\/fe\/a\.jpg"/); assert.match(s, /cg_victoryscreen_backdrop", "levelshots\/berlin\.dds"/); assert.match(s, /_fe::deadquote/); assert.match(s, /hud@fe_gorev1\.tga/); assert.deepEqual(b.pics, ['a.jpg'])
  const o = build(base(), A).gsc; assert.doesNotMatch(o, /fe_next|backdrop|deadquote|fe_airids/)
})
test('a zone with weather of its own', () => {
  const p = base(); p.objs.push(newObj(p, 'zone', [0, 0, 0], 0, { air: true, afog: 0, afogc: '#ff0000', aamb: 'ambient_x', aback: false })); const s = build(p, A).gsc; assert.match(s, /level\.fe_airids\[0\]/); assert.match(s, /z\.afog = 60000;/); assert.match(s, /z\.afogc = \(1, 0, 0\)/); assert.match(s, /z\.aback = 0/)
})
test('the fog keeps its colour unless one is chosen', () => { const f = (a: any) => { const p = base(), e = newEvent(p); e.acts = [{ t: 'fog', a }]; p.events.push(e); return /a_fog \(.*\)/.exec(build(p, A).gsc)![0] }; assert.match(f({ n: 900, sec: 3 }), /a_fog \(900, 3\)/); assert.match(f({ n: 900, sec: 3, c: '#00ff00' }), /\(0, 1, 0\)/) })
