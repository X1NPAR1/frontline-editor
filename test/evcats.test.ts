import test from 'node:test'
import assert from 'node:assert/strict'
import { addCat, blocksOf, dropCat, moveBlock, moveCat, setCat } from '../src/core/evcats.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { build } from '../src/core/compile.ts'
import type { Assets } from '../src/core/compile.ts'
import { newScene, putScene } from '../src/core/quick.ts'
const A: Assets = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: n => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const base = () => { const p = newProject('x'); p.objs.push(newObj(p, 'player', [0, -900, 0], 90)); const e = ['A', 'B', 'C', 'D'].map(n => { const q = newEvent(p, 'start', {}, n); p.events.push(q); return q }); return { p, e } }
const names = (p: any, c: string) => blocksOf(p).filter(b => b.cat === c).map(b => b.rows.map(r => r.e.name).join('+'))
test('an event is dropped into a category, in front of another one, and out again', () => {
  const { p, e } = base(); let [q, c] = addCat(p, 'Köy'); q = moveBlock(q, e[3].id, c); q = moveBlock(q, e[1].id, c); assert.deepEqual(names(q, c), ['D', 'B'])
  q = moveBlock(q, e[1].id, c, e[3].id); assert.deepEqual(names(q, c), ['B', 'D']); assert.deepEqual(names(q, ''), ['A', 'C'])
  q = moveBlock(q, e[1].id, '', e[0].id); assert.deepEqual(names(q, ''), ['B', 'A', 'C']); assert.equal(q.events.length, 4); assert.equal(q.events.find(x => x.name === 'B')!.group, undefined)
})
test('what is tied to an event goes with it', () => {
  const { p, e } = base(); e[2].host = { o: e[0].id, k: 'end' }; const [q0, c] = addCat(p, 'Köy'), q = moveBlock(q0, e[0].id, c); assert.deepEqual(names(q, c), ['A+C']); assert.deepEqual(names(q, ''), ['B', 'D'])
})
test('the events of a thing move together', () => {
  const { p, e } = base(), s = newObj(p, 'soldier', [0, 0, 0]); p.objs.push(s); e[0].host = { o: s.id, k: 'born' }; e[3].host = { o: s.id, k: 'born' }; const [q0, c] = addCat(p, 'Köy'), q = moveBlock(q0, '@' + s.id, c); assert.deepEqual(names(q, c), ['A+D'])
})
test('removing a category keeps its events; categories are renamed and ordered', () => {
  const { p, e } = base(); let [q, a] = addCat(p, 'Bir'), b = ''; [q, b] = addCat(q, 'İki'); q = moveBlock(q, e[0].id, a); q = moveCat(q, b, a); assert.deepEqual(q.evcats!.map(c => c.name), ['İki', 'Bir'])
  q = setCat(q, a, { name: 'Üç' }); assert.equal(q.evcats![1].name, 'Üç'); q = dropCat(q, a); assert.equal(q.events.length, 4); assert.equal(names(q, '').length, 4)
})
test('the game is the same with categories', () => {
  const { p, e } = base(), [q0, c] = addCat(p, 'Köy'); let q = q0; for (const x of e) q = moveBlock(q, x.id, c); assert.equal(build(q, A).gsc, build({ ...p, next: q.next }, A).gsc)
})
test('a scene that is changed on the map stays in its category', () => {
  const { p } = base(), sc = newScene(p, 'Sahne'); sc.when = { t: 'start', a: {} }; sc.steps = [{ t: 'objdone', a: { n: 1 } }]; let q = putScene(p, sc); const id = q.events.find(x => x.scene)!.id, [r, c] = addCat(q, 'Köy'); q = moveBlock(r, id, c); q = putScene(q, { ...sc, name: 'Yeni' }); assert.equal(q.events.find(x => x.id === id)!.group, c)
})
