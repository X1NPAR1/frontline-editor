import test from 'node:test'
import assert from 'node:assert/strict'
import { BUILT, BUILTSIZE, builtBrushes } from '../src/core/built.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { USES } from '../src/core/house.ts'
import { FURN } from '../src/core/plan.ts'
import { ROOMS, furnitureBox } from '../src/core/rooms.ts'
import { heldBack, holdBack } from '../src/core/waits.ts'
import { FULL, room, solids } from '../src/core/swing.ts'
import { newScene, putScene } from '../src/core/quick.ts'
import { box } from '../src/core/mapfile.ts'
import { expand } from '../src/core/extra.ts'
import { build as compile } from '../src/core/compile.ts'
import { buildHouse } from '../src/core/house.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { addReady } from '../src/core/ready.ts'
import { SCENES } from '../src/core/setpieces.ts'
const A = (t: string, a: any): any => ({ t, a })
const start = (t: string, d: any, acts: (id: string) => any[]) => { const p = newProject(), o = newObj(p, t, [0, 0, 0], 0, d); p.objs.push(o); const e = newEvent(p, 'signal', { name: 'x' }); e.acts.push(...acts(o.id)); p.events.push(e); return { p, o, e } }
test('what an event calls waits for that event', () => {
  const a = start('vehicle', { start: 'begin' }, u => [A('spawn', { u })]); assert.deepEqual(heldBack(a.p).map(h => h.how), ['call']); assert.equal(holdBack(a.p).objs.find(o => o.id === a.o.id)!.d.start, 'event'); assert.equal(a.o.d.start, 'begin', 'the project stays as it is')
  const b = start('relief', { off: false }, o => [A('relief', { o, on: true })]); assert.equal(holdBack(b.p).objs.find(o => o.id === b.o.id)!.d.off, true)
  const c = start('relief', { off: false }, o => [A('relief', { o, on: false })]); assert.deepEqual(heldBack(c.p), [], 'one that is only switched off runs from the start')
  a.e.enabled = false; assert.deepEqual(heldBack(a.p), []); assert.equal(holdBack(a.p), a.p)
})
test('a mortar area starts as it is told', () => {
  const p = newProject(), z = (d: any) => { const o = newObj(p, 'zone', [0, 0, 0], 0, { fx: 'mortar', ...d }); p.objs.push(o); return o.id }, a = z({}), b = z({ mstart: 'enter', mdelay: 3 }), c = z({ mstart: 'begin' }), E = expand(p).events, of = (i: string) => E.find(q => q.id === i + '_mortar')
  assert.equal(of(a), undefined); assert.equal(of(b)!.on.t, 'enter'); assert.equal(of(b)!.on.a.z, b); assert.equal(of(b)!.delay, 3); assert.equal(of(c)!.on.t, 'start'); assert.deepEqual([of(c)!.acts[0].t, of(c)!.acts[0].a.o], ['barrage', c])
})
test('a door opens as far as it is told and never into a wall', () => {
  const d = { tg: 'd', hinge: [0, 0, 0] as any, mid: [26, 0, 0] as any, leaf: 0 }, S = solids([box(-60, 60, 0, 60, 70, 120, 'w')])
  assert.equal(room([], d, 1), FULL); assert.equal(room([], { ...d, max: 40 }, 1), 40); assert.equal(room([], { ...d, max: 160 }, -1), 160)
  const near = solids([box(20, 20, 0, 60, 30, 120, 'w')]), r = room(near, { ...d, max: 160 }, 1); assert.ok(r < 60, String(r)); assert.equal(room(S, { ...d, max: 90 }, 1), 90)
})
test('built furniture fits its size, and every room of a use exists', () => {
  for (const m of Object.keys(BUILT)) { assert.ok(BUILTSIZE[m], m); for (const yaw of [0, 90, 180, 270]) { const q = { model: m, p: [100, 50, 10] as any, ang: [0, yaw, 0] as any, scale: 1, solid: true }, b = furnitureBox(q)!, v = builtBrushes(q, 'w').flatMap(x => x.verts()); assert.ok(v.length, m); for (const k of [0, 1, 2]) { assert.ok(Math.min(...v.map(c => c[k])) >= b[2 * k] - 2.5, `${m} ${yaw} ${k}`); assert.ok(Math.max(...v.map(c => c[k])) <= b[2 * k + 1] + 2.5, `${m} ${yaw} ${k}`) } } }
  for (const [u, { f }] of Object.entries(USES)) for (const r of f.flat()) assert.ok(ROOMS[r], u + ' ' + r)
  for (const m of Object.keys(BUILT)) assert.ok(FURN.some(q => q.m === m), m + ' can be put down by hand')
})
const NOGAME: any = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: (n: string) => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
test('a prisoner knows his door and the weapon he takes', () => {
  const { p } = addReady(newProject(), SCENES.find(s => s.id === 'prisoner')!, [0, 0, 0], a => a), c = compile(p, NOGAME), e = p.objs.find(o => o.d.captive)!, w = p.objs.find(o => o.t === 'item')!
  assert.match(c.gsc, /c\.by = "door";/); assert.match(c.gsc, /c\.door = "o\d+:i-0-\d+";/); assert.ok(c.gsc.includes(`c.gun = "${w.id}";`)); assert.ok(c.gsc.includes(`level.fe_gunname["${w.id}"] = "mp40";`)); assert.match(c.map, new RegExp(`"targetname" "fe_${w.id}"`)); assert.ok(c.gsc.includes(`e_armed ("`) && c.gsc.includes(`"${e.id}"`)); assert.ok(!/undefined|NaN/.test(c.gsc + c.map))
})
test('the barred door is cut out of its picture without gaps', () => {
  const o = newObj(newProject(), 'house', [0, 0, 0], 0, PRESET_HOUSES.find(h => h.id === 'de_prison')!.d), H = buildHouse(o), D = H.doors.filter(d => d.prims.length > 1); assert.equal(D.length, 6)
  for (const d of D) for (const b of d.prims) for (const f of b.faces) if (f.crop) { assert.ok(f.crop[0] < f.crop[1] && f.crop[2] < f.crop[3]); assert.ok(f.crop.every(v => v > -.001 && v < 1.001)) }
})
test('a machine gun stands on the sill below its feet, and speed areas are known', () => {
  const p = newProject(); p.objs.push(newObj(p, 'player', [0, -500, 0], 0), newObj(p, 'block', [0, 0, 0], 0, { w: 80, l: 80, h: 40 }), newObj(p, 'mg', [0, 0, 47], 90), newObj(p, 'zone', [900, 0, 0], 0, { fx: 'speed', smph: 30 })); const c = compile(p, NOGAME)
  const m = c.map.match(/"classname" "misc_mg42"[^}]*/)![0], z = Number(m.match(/"origin" "\S+ \S+ (\S+)"/)![1]); assert.ok(Math.abs(z - 40) < 1.1, String(z)); assert.match(c.gsc, /z\.smph = 30;/); assert.match(c.gsc, /fe_speedids\[0\] = /)
})
test('men in a house change places when needed or at the chosen interval', () => {
  const p = newProject(); const h = newObj(p, 'house', [0, 0, 0], 0), u = newObj(p, 'soldier', [0, 0, 6], 0); p.objs.push(newObj(p, 'player', [0, -900, 0], 90), h, u)
  const last = (a: any) => { const e = newEvent(p); e.acts = [A('garrison', { u: u.id, o: h.id, ...a })]; return compile({ ...p, events: [e] }, NOGAME).gsc.match(/a_garrison \(.*, (\d+)\);/)![1] }
  assert.equal(last({}), '0'); assert.equal(last({ chg: 'time', csec: 60 }), '60'); assert.equal(last({ chg: 'need', csec: 60 }), '0')
})
test('men fall back to several places, shoot or not and disappear', () => {
  const p = newProject(), u = newObj(p, 'soldier', [0, 0, 6], 0), a = newObj(p, 'point', [900, 0, 0], 0), b = newObj(p, 'point', [900, 600, 0], 0); u.d.count = 4; p.objs.push(newObj(p, 'player', [0, -900, 0], 90), u, a, b)
  const s = newScene(p, 'R'); s.when = { t: 'left', a: { u: u.id, n: 2 } }; s.steps = [{ t: 'retreat', a: { u: u.id, p: a.id, more: [b.id], fire: true, end: 'unseen' } }]
  const g = compile(putScene(p, s), NOGAME).gsc; assert.match(g, new RegExp(`a_retreat \\("${u.id}", "${a.id}", maps\\\\_fe::names \\("${b.id}"\\), (1|true), "unseen", (1|true)\\)`)); assert.match(g, /e_left/)
  for (const q of [a, b]) assert.ok(g.includes(`"${q.id}"`))
})
