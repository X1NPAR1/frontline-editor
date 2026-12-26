import test from 'node:test'
import assert from 'node:assert/strict'
import { check } from '../src/core/check.ts'
import type { Issue } from '../src/core/check.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { BYHAND, applyFix } from '../src/core/fixes.ts'
import type { Fix } from '../src/core/fixes.ts'
import { newScene, putScene } from '../src/core/quick.ts'
import type { Project } from '../src/core/schema.ts'

const A = { building: () => null } as any
const mk = () => { const p = newProject('x', 65); p.objs = []; p.events = []; p.talks = []; return p }
const put = (p: Project, t: string, at: [number, number, number], d: any = {}) => { const o = newObj(p, t, at, 0, d); p.objs.push(o); return o }
const find = (p: Project, k: Fix['k']) => check(p, A).find((i: Issue) => i.fix?.some(f => f.k === k))
/** the message is there, the button is pressed, the message is gone and nothing new broke */
const mends = (p: Project, k: Fix['k']) => { const i = find(p, k); assert.ok(i, 'no message for ' + k); const f = i.fix!.find(q => q.k === k)!, was = JSON.stringify(p), q = applyFix(p, f, i); assert.equal(JSON.stringify(p), was, 'the old project was changed'); assert.ok(!check(q, A).some(z => z.fix?.some(y => y.k === k) && z.obj === i.obj), 'still there'); assert.ok(check(q, A).filter(z => z.lv === 'error').length <= check(p, A).filter(z => z.lv === 'error').length); return q }

test('a man nobody calls appears at the start', () => { const p = mk(); put(p, 'player', [0, 0, 0]); const s = put(p, 'soldier', [300, 0, 0], { start: 'event' }), q = mends(p, 'now'); assert.equal(q.objs.find(o => o.id === s.id)!.d.start, 'begin'); assert.ok(find(p, 'zone')) })
test('a vehicle nobody calls too', () => { const p = mk(); put(p, 'player', [0, 0, 0]); put(p, 'vehicle', [500, 0, 0], { start: 'event' }); mends(p, 'now') })
test('a missing player start is placed', () => { const q = mends(mk(), 'player'); assert.equal(q.objs.filter(o => o.t === 'player').length, 1) })
test('the player start is not put into a house', () => { const p = mk(); put(p, 'wall', [0, 0, 0], { line: 'stone', h: 100, pts: [[-200, 0], [200, 0]] }); const q = mends(p, 'player'); assert.ok(!check(q, A).some(i => i.lv === 'error'), JSON.stringify(check(q, A))) })
test('a man in a wall steps aside', () => { const p = mk(); put(p, 'player', [0, 600, 0]); put(p, 'wall', [0, 0, 0], { line: 'stone', h: 100, pts: [[-200, 0], [200, 0]] }); const s = put(p, 'soldier', [0, 0, 0]), q = mends(p, 'aside'), o = q.objs.find(x => x.id === s.id)!; assert.ok(Math.hypot(o.p[0], o.p[1]) > 10 && Math.hypot(o.p[0], o.p[1]) < 120) })
test('what is outside comes back', () => { const p = mk(); put(p, 'player', [0, 0, 0]); put(p, 'soldier', [99999, 0, 0]); mends(p, 'inside') })
test('only one player start stays', () => { const p = mk(), a = put(p, 'player', [0, 0, 0]); put(p, 'player', [500, 0, 0]); const q = mends(p, 'single'); assert.deepEqual(q.objs.map(o => o.id), [a.id]) })
test('an empty event goes', () => { const p = mk(); put(p, 'player', [0, 0, 0]); p.events.push(newEvent(p, 'start', {}, 'e')); assert.equal(mends(p, 'drop').events.length, 0) })
test('links to deleted points go', () => { const p = mk(); put(p, 'player', [0, 0, 0]); const b = put(p, 'wp', [200, 0, 0]); put(p, 'wp', [400, 0, 0], { links: [{ to: 'gone', w: 1 }, { to: b.id, w: 1 }] }); assert.equal(mends(p, 'links').objs.at(-1)!.d.links.length, 1) })
test('empty lines of a talk go', () => { const p = mk(); put(p, 'player', [0, 0, 0]); p.talks.push({ id: 't1', name: 'k', lines: [{ sound: '', text: '' }, { sound: '', text: 'a' }] } as any); assert.equal(mends(p, 'lines').talks[0].lines.length, 1) })
test('a truck that goes nowhere is told', () => { const p = mk(); put(p, 'player', [0, 0, 0]); const v = put(p, 'vehicle', [500, 0, 0], { veh: 'truck', start: 'event' }); assert.ok(find(p, 'route')); const w = put(p, 'vwp', [900, 0, 0]); v.d.route = w.id; assert.ok(!find(p, 'route')) })
test('buttons that need the map are marked', () => { for (const k of ['zone', 'route', 'win'] as const) assert.ok(BYHAND.has(k)) })
test('a man alone at a door may be kept alive, by hand and in a scene', () => {
  const p = mk(); put(p, 'player', [0, -900, 0]); const m = put(p, 'soldier', [300, 0, 0], { ai: 'ally_airborne_garand_82nd', count: 1 }), d = put(p, 'door', [500, 0, 0]), e = newEvent(p, 'start', {}); e.acts = [{ t: 'kick', a: { u: m.id, o: d.id } }]; p.events.push(e)
  assert.ok(!find(p, 'guard'), 'nobody shoots at him'); const foe = put(p, 'soldier', [900, 0, 0], { ai: 'axis_wehrmacht_soldier_kar98k', count: 1 }); assert.equal(mends(p, 'guard').events[0].acts[0].a.safe, true)
  put(p, 'soldier', [0, 300, 0], { ai: 'ally_airborne_garand_82nd', count: 1 }); assert.ok(!find(p, 'guard'), 'another man takes over'); void foe
  const z = mk(); put(z, 'player', [0, -900, 0]); const n = put(z, 'soldier', [300, 0, 0], { ai: 'ally_airborne_garand_82nd', count: 1 }), g = put(z, 'door', [500, 0, 0]); put(z, 'soldier', [900, 0, 0], { ai: 'axis_wehrmacht_soldier_kar98k', count: 1 })
  const sc = newScene(z, 'S'); sc.when = { t: 'start', a: {} }; sc.steps = [{ t: 'kick', a: { u: n.id, o: g.id } }]; const q = mends(putScene(z, sc), 'guard'); assert.equal(q.scenes![0].steps[0].a.safe, true); assert.equal(q.events[0].acts.find(a => a.t === 'kick')!.a.safe, true)
})
test('a double path point is taken out on its own storey only', async () => {
  const { badNodes, dropFromText } = await import('../src/core/repair.ts'), n = (z: number, c = 'node_pathnode') => `{\n"classname" "${c}"\n"origin" "10 20 ${z}"\n}\n`
  const log = 'Duplicate linking nodes at 10 20 41\nERROR: Pathnode (Cover Stand) at (10 20 289.125) has no connections leaving it', b = badNodes(log); assert.equal(b.length, 2)
  const r = dropFromText(n(41) + n(41) + n(177) + n(313, 'node_cover_stand'), b); assert.equal(r.n, 2); assert.deepEqual([...r.text.matchAll(/20 (\d+)"/g)].map(m => m[1]), ['41', '177'])
})
