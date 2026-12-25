import { SEATS, firing, manAi, menOf } from '../src/core/schema.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { ACTS, CONDS, EVENTS } from '../src/core/blocks.ts'
import { fitsStep, settle, RECIPES, STEPS, TEAMS, afterScene, answer, apply, dropScene, freeScene, mend, needOf, newScene, offer, putScene, putTimer, warnOf, whenOf } from '../src/core/quick.ts'
import type { Project, Scene } from '../src/core/schema.ts'
const make = () => { const p = newProject(), add = (t: string, x = 0, d = {}) => { const o = newObj(p, t, [x, 0, 0], 0, d); p.objs.push(o); return o }; return { p, add, zone: add('zone'), man: add('soldier', 500), house: add('house', 900), mg: add('mg', 700, { manned: true }), tank: add('vehicle', 1500, { veh: 'tiger' }) } }
const act = (p: Project, id: string) => p.events.find(e => e.id === id)!.acts.map(a => a.t).join()
test('an American comes and breaks the door when the player enters', () => {
  const { p, zone, man, house } = make(), s = newScene(p, 'A'); s.when = whenOf(zone)!; s.steps = [{ t: 'come', a: { u: man.id } }, { t: 'kick', a: { u: man.id, o: house.id + ':0-0-1' } }]; const q = putScene(p, s), e = q.events[0]
  assert.equal(q.events.length, 1); assert.equal(e.on.t, 'enter'); assert.equal(act(q, s.id), 'spawn,until,kick'); assert.equal(e.acts[2].a.o, house.id + ':0-0-1'); assert.equal(q.objs.find(o => o.id === man.id)!.d.start, 'event')
})
test('nobody fires until the player comes, then a German takes the gun', () => {
  const { p, zone, man, mg } = make(), s = newScene(p, 'B'); s.when = whenOf(zone)!; s.truce = { back: true }; s.steps = [{ t: 'come', a: { u: man.id } }, { t: 'mg', a: { u: man.id, m: mg.id } }]; const q = putScene(p, s)
  assert.equal(act(q, s.id + 'a'), 'truce'); assert.equal(q.events.find(e => e.id === s.id + 'a')!.on.t, 'start'); assert.equal(act(q, s.id), 'truce,spawn,until,mg'); assert.equal(q.objs.find(o => o.id === mg.id)!.d.manned, false)
  const r = dropScene(q, s.id); assert.equal(r.events.length, 0); assert.equal(r.objs.find(o => o.id === mg.id)!.d.manned, true); assert.equal(r.objs.find(o => o.id === man.id)!.d.start, 'begin')
})
test('without the tank destroyed nothing happens, and the player is told why', () => {
  const { p, zone, tank, man } = make(), s = newScene(p, 'C'); s.when = whenOf(zone)!; s.need = [needOf(tank)!]; s.warn = warnOf(s.need[0], p)[0]; s.steps = [{ t: 'come', a: { u: man.id } }]; const q = putScene(p, s), e = q.events.find(x => x.id === s.id)!, w = q.events.find(x => x.id === s.id + 'w')!
  assert.deepEqual(e.conds, [{ t: 'wiped', a: { u: tank.id } }]); assert.ok(!e.keep); assert.equal(w.conds[0].not, true); assert.ok(w.repeat); assert.equal(w.acts[0].a.text, 'Önce tankı yok et.')
})
test('scenes follow each other', () => {
  const { p, zone, man } = make(), a = newScene(p, '1'), b = newScene(p, '2'); a.when = whenOf(zone)!; a.steps = [{ t: 'come', a: { u: man.id } }]; b.when = afterScene(a.id); b.steps = [{ t: 'win', a: {} }]; const q = putScene(putScene(p, a), b)
  assert.ok(act(q, a.id).endsWith('signal')); assert.equal(q.events.find(e => e.id === b.id)!.on.a.name, q.events.find(e => e.id === a.id)!.acts.at(-1)!.a.name)
  const c = { ...b, when: whenOf(zone)!, need: [{ t: 'wassig', a: afterScene(a.id).a }] }; assert.ok(act(putScene(q, c), a.id).endsWith('signal')); assert.ok(!act(putScene(q, { ...c, need: [] }), a.id).endsWith('signal'))
})
test('writing the scenes twice changes nothing, and events made by hand are left alone', () => { const { p, zone, man } = make(); p.events.push({ id: 'e99', name: 'elle', on: { t: 'start', a: {} }, repeat: false, enabled: true, delay: 0, any: false, conds: [], acts: [], x: 0, y: 0 }); const s = newScene(p, 'A'); s.when = whenOf(zone)!; s.steps = [{ t: 'come', a: { u: man.id } }]; const q = putScene(p, s); assert.deepEqual(apply(q), q); assert.ok(q.events.some(e => e.id === 'e99')) })
test('what the scene put on the map goes with it, unless it is used elsewhere', () => {
  const { p } = make(), z = answer(p, 'zone', [0, 0, 0])[0], m = answer(p, 'man', [9, 9, 0], { ai: TEAMS[1].ai })[0], v = answer(p, 'veh', [500, 0, 0])[0]; p.objs.push(z, m, v); const w = answer(p, 'to', [100, 0, 0], { who: v.id }); v.d.route = w[0].id; p.objs.push(...w)
  const s = newScene(p, 'A'); s.when = whenOf(z)!; s.made = [z, m, v, ...w].map(o => o.id); s.steps = [{ t: 'come', a: { u: m.id } }, { t: 'car', a: { u: v.id, to: w[0].id } }]; const q = putScene(p, s), n = p.objs.length
  assert.equal(dropScene(q, s.id).objs.length, n - 5); q.events.push({ ...q.events[0], id: 'e50', scene: undefined }); assert.ok(dropScene(q, s.id).objs.length > n - 5)
})
test('a deleted soldier takes his steps with him', () => { const { p, zone, man } = make(), s = newScene(p, 'A'); s.when = whenOf(zone)!; s.steps = [{ t: 'come', a: { u: man.id } }, { t: 'attack', a: { u: man.id } }, { t: 'win', a: {} }]; const q = putScene(p, s), r = mend({ ...q, objs: q.objs.filter(o => o.id !== man.id) }); assert.equal(r.scenes![0].steps.length, 1); assert.equal(act(r, s.id), 'win') })
test('an event changed by hand becomes an ordinary one', () => { const { p, zone, man } = make(), s = newScene(p, 'A'); s.when = whenOf(zone)!; s.steps = [{ t: 'come', a: { u: man.id } }]; const q = freeScene(putScene(p, s), s.id); assert.equal(q.scenes!.length, 0); assert.ok(!q.events[0].scene); assert.equal(apply(q).events.length, 1) })
test('who dies at the door: another man, or nobody', () => {
  const { p, zone, man, house } = make(), s = newScene(p, 'K'); s.when = whenOf(zone)!; s.steps = [{ t: 'kick', a: { u: man.id, o: house.id + ':0-0-1' } }]; const kick = (q: any) => q.events[0].acts.find((a: any) => a.t === 'kick').a.safe
  assert.equal(kick(putScene(p, s)), false); s.steps[0].a.safe = true; assert.equal(kick(putScene(p, s)), true)
})
test('only what makes sense is offered', () => { const { p, zone, man, tank } = make(), s = newScene(p, 'A'); s.when = whenOf(zone)!; assert.deepEqual(offer(p, s).own, []); s.steps = [{ t: 'come', a: { u: man.id } }]; assert.ok(offer(p, s).own.includes('kick')); assert.ok(!offer(p, s).own.includes('fire')); s.steps = [{ t: 'car', a: { u: tank.id } }]; assert.ok(offer(p, s).own.includes('fire')); assert.ok(!offer(p, s).own.includes('unload')) })
test('every step, recipe, event and condition exists', () => { const { p, man } = make(); for (const [k, x] of Object.entries(STEPS)) { const a: any = { u: man.id, o: 'o', p: 'p', m: 'm', w: 'w', v: 'v', text: 'x', sec: 1, n: 1, l: ['l'], acts: [] }; for (const c of x.acts(a, p)) assert.ok(ACTS[c.t], k + ' ' + c.t); assert.ok(x.s(i => i, a)[1]) } for (const r of RECIPES) for (const s of r.steps) assert.ok(STEPS[s.t], r.id); for (const o of p.objs) { const w = whenOf(o), n = needOf(o); if (w) assert.ok(EVENTS[w.t]); if (n) assert.ok(CONDS[n.t]) } })
test('a timer between two steps: the next thing happens that many seconds later', () => {
  const { p, zone, man, house } = make(), s = newScene(p, 'T'); s.when = whenOf(zone)!; s.steps = [{ t: 'come', a: { u: man.id } }, { t: 'kick', a: { u: man.id, o: house.id + ':0-0-1' } }]
  const q = putScene(p, putTimer(s, 1, 7.5)); assert.equal(act(q, s.id), 'spawn,until,wait,kick'); assert.equal(q.events[0].acts[2].a.sec, 7.5); assert.ok(!q.events[0].acts[2].bg)
  // counted from the start of the step before: that one is not waited for
  const z = putTimer(s, 1, 4); z.steps[0].bg = true; assert.equal(act(putScene(p, z), s.id), 'spawn,wait,kick'); assert.equal(act(putScene(p, putTimer(s, 0, 3)), s.id), 'wait,spawn,kick')
})

test('tank hunters get Thompsons and a leader, what the author changed stays', () => {
  const { p, man, tank } = make(), s = newScene(p, 'A'); s.when = { t: 'start', a: {} } as any; s.steps = [{ t: 'hunt', a: { u: man.id, v: tank.id, w: 'w' } }, { t: 'fire', a: { u: tank.id } }]; p.scenes = [s]; tank.d.arms = 'gun'
  const q = settle(p), m = q.objs.find(o => o.id === man.id)!; assert.equal(m.d.arm, 'smg'); assert.equal(m.d.lead, 'Lt.'); assert.equal(q.scenes![0].steps[1].a.with, 'gun')
  const own = settle({ ...q, objs: q.objs.map(o => o.id === man.id ? { ...o, d: { ...o.d, arm: '', lead: '' } } : o) }); assert.equal(own.objs.find(o => o.id === man.id)!.d.arm, ''); assert.equal(settle(own), own)
  assert.deepEqual(STEPS.fire.acts({ u: 't', with: 'gun' }, p).map(a => a.a.on), [true, false]); assert.deepEqual(STEPS.fire.acts({ u: 't' }, p).map(a => a.a.on), [true, true])
})
test('leader and weapons change the soldier type inside his own army', () => {
  const A = (ai: string, d: any = { arm: 'smg', lead: 'Lt.' }) => [manAi({ ai, ...d }, 0), manAi({ ai, ...d }, 1)]
  assert.deepEqual(A('ally_airborne_garand_82nd'), ['ally_airborne_officer_thompson_82nd', 'ally_airborne_thompson_82nd']); assert.deepEqual(A('ally_airborne_snow_bar'), ['ally_airborne_snow_officer_thompson', 'ally_airborne_snow_thompson'])
  assert.deepEqual(A('ally_russianarmy_mosin'), ['ally_russianarmy_officer_ppsh', 'ally_russianarmy_ppsh']); assert.deepEqual(A('ally_british_commando_bren'), ['ally_british_officer_sten', 'ally_british_commando_sten']); assert.deepEqual(A('axis_wehrmacht_soldier_kar98k'), ['axis_wehrmacht_officer_mp40', 'axis_wehrmacht_soldier_mp40']); assert.deepEqual(A('ally_airborne_garand', {}), ['ally_airborne_garand', 'ally_airborne_garand'])
})
test('a tank fires with the weapons it was given', () => {
  const f = (d: any) => firing({ veh: 'tiger', fire: 'begin', ...d }); assert.deepEqual(f({}), ['begin', 'begin']); assert.deepEqual(f({ arms: 'gun' }), ['begin', 'never']); assert.deepEqual(f({ arms: 'mg', fire: 'zone' }), ['never', 'zone']); assert.deepEqual(f({ arms: 'none' }), ['never', 'never']); assert.deepEqual(f({ fire: 'wp', mgfire: 'begin' }), ['wp', 'begin']); assert.deepEqual(firing({ veh: 'halftrack' }), ['never', 'begin'])
})
test('the Soviet truck carries Soviet men and takes the orders of a truck', () => {
  const p = newProject('t', 65), v = newObj(p, 'vehicle', [0, 0, 0], 0, { veh: 'sovtruck' }), m = menOf(v.d); assert.equal(m.length, 9); assert.ok(m.filter(Boolean).every(a => a.startsWith('ally_russian'))); assert.ok(fitsStep('unload', v)); assert.ok(!fitsStep('fire', v)); assert.equal(SEATS.sovtruck.length, SEATS.truck.length)
})
