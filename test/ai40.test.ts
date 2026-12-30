import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { AiError, clash, meet, runAi } from '../src/core/aitools.ts'
import type { AiCtx } from '../src/core/aitools.ts'
import { AITOOLS } from '../src/core/ailist.ts'
import { ACTS, CONDS, EVENTS } from '../src/core/blocks.ts'
import { firstProject, newObj } from '../src/core/defaults.ts'
import { KINDS, defaults, speakEnglish } from '../src/core/schema.ts'
import type { Project } from '../src/core/schema.ts'
import { Mcp, newKey } from '../src/main/mcp.ts'
const ix: any = { models: [{ n: 'barrel_tan', cat: 'military' }, { n: 'head_x', cat: 'hidden' }], sounds: [{ name: 'dog', kind: 'sfx' }], anims: [], fx: ['fire/medfire'], ai: [{ id: 'axis_wehrmacht_soldier_kar98k', team: 'axis', name: ['Alman', 'German'] }], skies: ['sky/dam'], tex: ['a/b'], buildings: [{ id: 'own_well', name: ['Kuyu', 'Well'], tags: ['own'] }] }
const C = (p: Project): AiCtx => ({ p, ix, lang: 1, half: 4096, foot: o => o.t === 'house' ? [-o.d.w / 2, -o.d.l / 2, o.d.w / 2, o.d.l / 2] : o.t === 'prop' ? [-15, -15, 15, 15] : null, ground: () => 0 })
const run = (p: Project, n: string, a: any = {}) => runAi(n, a, C(p)), no = (p: Project, n: string, a: any, m: RegExp) => assert.throws(() => run(p, n, a), (e: any) => e instanceof AiError && m.test(e.message), `${n} ${JSON.stringify(a)}`)
test('things are found, placed, moved and deleted; the map given in stays as it was', () => {
  const p = firstProject(), was = JSON.stringify(p); assert.equal(run(p, 'search', { words: 'well' }).out.results[0].put, 'building:own_well'); assert.equal(run(p, 'search', { words: 'kuyu' }).out.found, 1); assert.equal(run(p, 'search', { words: 'head' }).out.results.some((r: any) => r.put === 'model:head_x'), false)
  const a = run(p, 'place_objects', { objects: [{ put: 'building:own_well', x: 10, y: 20, yaw: 30 }, { put: 'kind:wall', points: [[100, 100], [300, 100], [300, 300]], settings: { h: 64 } }] }); assert.equal(JSON.stringify(p), was); assert.equal(a.p!.objs.length, 3); assert.ok(a.p!.next > p.next)
  const w = a.p!.objs[2]; assert.deepEqual([w.p, w.d.pts, w.d.h], [[100, 100, 0], [[0, 0], [200, 0], [200, 200]], 64])
  const b = run(a.p!, 'change_objects', { objects: [{ id: a.ids![0], x: -50, name: 'Kuyum' }] }).p!; assert.deepEqual([b.objs[1].p, b.objs[1].yaw, b.objs[1].name], [[-50, 20, 0], 30, 'Kuyum']); assert.deepEqual(run(b, 'delete_objects', { ids: a.ids }).drop, a.ids)
  assert.deepEqual(run(b, 'list_objects', { kind: 'wall' }).out.objects[0].points, [[100, 100], [300, 100], [300, 300]]); assert.equal(run(b, 'list_objects', { x: 300, y: 300, within: 20 }).out.found, 1)
})
test('whatever is wrong is refused with a sentence, and nothing else happens', () => {
  const p = firstProject(), h = newObj(p, 'house', [0, 0, 0]); p.objs.push(h, { ...newObj(p, 'prop', [0, 0, 0]), locked: true }); const L = p.objs[2].id
  no(p, 'place_objects', { objects: [{ put: 'model:barrel', x: 0, y: 0 }] }, /Did you mean: barrel_tan/); no(p, 'place_objects', { objects: [{ put: 'model:barrel_tan', x: 9999, y: 0 }] }, /outside of the map/); no(p, 'place_objects', { objects: [{ put: 'model:barrel_tan', x: NaN, y: 0 }] }, /number/); no(p, 'place_objects', { objects: [] }, /1 to 200/); no(p, 'place_objects', { objects: [{ put: 'kind:cut', x: 0, y: 0 }] }, /cannot be placed/); no(p, 'place_objects', { objects: [{ put: 'kind:constructor', x: 0, y: 0 }] }, /cannot be placed/); no(p, 'place_objects', { objects: [{ put: 'kind:wall', x: 0, y: 0 }] }, /points/)
  no(p, 'change_objects', { objects: [{ id: h.id, settings: { bogus: 1 } }] }, /no setting "bogus"/); no(p, 'change_objects', { objects: [{ id: h.id, settings: { __proto__x: 1 } }] }, /no setting/); no(p, 'change_objects', { objects: [{ id: h.id, settings: { style: 'gold' } }] }, /must be one of/); no(p, 'change_objects', { objects: [{ id: L, x: 5 }] }, /locked/); no(p, 'get_object', { id: 'nope' }, /no object/); no(p, 'get_object', {}, /needs "id"/); no(p, 'read_map', { x: 1 }, /no argument/); no(p, 'save_file', {}, /no tool/)
  const r = run(p, 'change_objects', { objects: [{ id: h.id, settings: { fl: 9 } }] }); assert.equal(r.p!.objs[1].d.fl, 4); assert.match(r.out.notes[0], /4 was used/); assert.deepEqual(run(p, 'delete_objects', { ids: [L, h.id] }), { drop: [h.id], say: ['1 nesne silindi.', '1 object was deleted.'], out: { deleted: [h.id], locked_and_kept: [L] } })
})
test('an event is built from the cards of the scenario, script lines are not', () => {
  const p = firstProject(), z = newObj(p, 'zone', [0, 0, 0]); p.objs.push(z); const ev = (x: any = {}) => ({ name: 'In', when: { type: 'enter', settings: { z: z.id } }, steps: [{ type: 'hint', settings: { text: 'Hi' }, do_not_wait: true }], ...x })
  const r = run(p, 'add_event', ev()); const e = r.p!.events[0]; assert.deepEqual([e.on, e.acts], [{ t: 'enter', a: { u: '@player', z: z.id, n: 1 } }, [{ t: 'hint', a: { ...e.acts[0].a, text: 'Hi' }, bg: true }]]); assert.equal(run(r.p!, 'list_events').out.found, 1); assert.equal(run(r.p!, 'delete_event', { id: e.id }).dropEv, e.id)
  no(p, 'add_event', ev({ when: { type: 'enter' } }), /Still to be chosen: when: "z"/); no(p, 'add_event', ev({ when: { type: 'enter', settings: { z: 'z99' } } }), /there is no "z99"/); no(p, 'add_event', ev({ steps: [{ type: 'code', settings: { code: 'x' } }] }), /written by the user/); no(p, 'add_event', ev({ steps: [{ type: 'toString' }] }), /no step/); no(p, 'add_event', ev({ steps: [] }), /1 to 200/)
})
test('every kind and every card can be described', () => {
  const p = firstProject(); for (const k of Object.keys(KINDS)) assert.doesNotThrow(() => JSON.stringify(run(p, 'describe', { what: 'object', name: k })), k); for (const [w, T] of [['event', EVENTS], ['condition', CONDS], ['step', ACTS]] as const) { assert.ok(run(p, 'describe', { what: w }).out); for (const k of Object.keys(T)) assert.ok(run(p, 'describe', { what: w, name: k }).out.settings, k) } assert.ok(run(p, 'describe', { what: 'map' }).out.settings.length > 5); assert.deepEqual(run(p, 'change_map', { settings: { sky: 'sky/dam' } }).p!.env.sky, 'sky/dam')
})
test('what stands in what is told, turned things too', () => {
  const B = [[0, 0], [10, 0], [10, 10], [0, 10]], at = (x: number, y: number) => B.map(q => [q[0] + x, q[1] + y]); assert.equal(meet(B, at(5, 5)), true); assert.equal(meet(B, at(9, 0)), false); assert.equal(meet(B, at(30, 0)), false)
  const p = firstProject(), h = newObj(p, 'house', [0, 0, 0], 90, { w: 400, l: 200 }), a = newObj(p, 'prop', [0, 180, 0]), b = newObj(p, 'prop', [180, 0, 0]); p.objs.push(h, a, b); assert.equal(clash(a, p.objs, C(p)).length, 1); assert.equal(clash(b, p.objs, C(p)).length, 0)
})
test('the door: only with the key, only from this computer, never from a web page', async () => {
  const key = newKey(), seen: string[] = [], m = new Mcp(async (t, a) => { seen.push(t); if (t === 'undo_last') throw new Error('x'); return t === 'take_picture' ? { image: 'AAAA' } : { text: JSON.stringify(a) } }, '1.2.3', key), port = await m.start(0), other = new Mcp(async () => ({}), '1', key)
  const ask = (body: any, h: Record<string, string> = {}, path = '/mcp', method = 'POST') => new Promise<{ s: number; b: any }>((ok, bad) => { const q = http.request({ host: '127.0.0.1', port, path, method, headers: { authorization: 'Bearer ' + key, ...h } }, r => { let t = ''; r.on('data', d => t += d); r.on('end', () => ok({ s: r.statusCode!, b: t ? JSON.parse(t) : null })) }); q.on('error', bad); q.end(typeof body === 'string' ? body : JSON.stringify(body)) }), rpc = (method: string, params: any = {}) => ({ jsonrpc: '2.0', id: 7, method, params })
  try {
    for (const [h, s] of [[{ authorization: '' }, 401], [{ authorization: 'Bearer ' + newKey() }, 401], [{ authorization: 'Bearer ' + key.slice(1) }, 401], [{ origin: 'http://127.0.0.1' }, 403], [{ host: 'evil.test' }, 403], [{ host: 'localhost:' + port }, 200]] as [any, number][]) assert.equal((await ask(rpc('ping'), h)).s, s, JSON.stringify(h)); assert.deepEqual(seen, [])
    assert.equal((await ask(rpc('ping'), {}, '/other')).s, 404); assert.equal((await ask('', {}, '/mcp', 'GET')).s, 405); assert.equal((await ask('{')).s, 400); assert.equal((await ask({ jsonrpc: '2.0', method: 'notifications/initialized' })).s, 202)
    const i = (await ask(rpc('initialize', { protocolVersion: '1999-01-01' }))).b.result; assert.equal(i.protocolVersion, '2025-06-18'); assert.equal(i.serverInfo.version, '1.2.3'); assert.equal((await ask(rpc('tools/list'))).b.result.tools.length, AITOOLS.length)
    assert.equal((await ask(rpc('tools/call', { name: 'read_map', arguments: { a: 1 } }))).b.result.content[0].text, '{"a":1}'); assert.equal((await ask(rpc('tools/call', { name: 'take_picture' }))).b.result.content[0].type, 'image'); const bad = (await ask(rpc('tools/call', { name: 'undo_last' }))).b.result; assert.equal(bad.isError, true); assert.equal((await ask(rpc('tools/call', { name: 'rm' }))).b.error.code, -32602); assert.equal((await ask(rpc('nope'))).b.error.code, -32601)
    const p2 = await other.start(port); assert.notEqual(p2, port)
    m.setKey(newKey()); assert.equal((await ask(rpc('ping'))).s, 401)
  } finally { m.stop(); other.stop() }
  await assert.rejects(ask(rpc('ping')))
})
test('ready texts of new things come in English for people who use the program in English', () => {
  const tr = defaults(ACTS.range.f).text; speakEnglish(true); try { assert.equal(defaults(ACTS.range.f).text, 'Distance to target (metres): '); for (const T of [ACTS, EVENTS, CONDS]) for (const [k, b] of Object.entries(T)) for (const [n, v] of Object.entries(defaults(b.f))) assert.ok(typeof v !== 'string' || !/[ğşıİĞŞçÇöÖüÜ]/.test(v), `${k}.${n} ${v}`); for (const [k, K] of Object.entries(KINDS)) for (const [n, v] of Object.entries(defaults(K.fields))) assert.ok(typeof v !== 'string' || !/[ğşıİĞŞçÇöÖüÜ]/.test(v), `${k}.${n} ${v}`) } finally { speakEnglish(false) } assert.equal(defaults(ACTS.range.f).text, tr)
})
