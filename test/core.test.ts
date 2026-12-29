import { buildingRuin } from '../src/core/ruin.ts'
import { blockPrims } from '../src/core/extra.ts'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { ACTS, CONDS, EVENTS } from '../src/core/blocks.ts'
import { build } from '../src/core/compile.ts'
import type { Assets } from '../src/core/compile.ts'
import { run } from '../src/core/pipeline.ts'
import { coversOf } from '../src/core/covers.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse, doorsOf } from '../src/core/house.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { badNodes, dropFromText } from '../src/core/repair.ts'
import { KINDS, LINES, defaults } from '../src/core/schema.ts'
import type { Field, Obj } from '../src/core/schema.ts'
import { CREWS, GUNS } from '../src/core/schema.ts'
import { Vfs, zip } from '../src/core/vfs.ts'
import { Ground, rowModels } from '../src/core/world.ts'

/** a stand-in for the game: every name exists */
const A: Assets = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: n => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const RT = fs.readFileSync(path.join(import.meta.dirname, '../game/_fe.gsc'), 'latin1'), known = new Set([...RT.replace(/\r/g, '').matchAll(/^(\w+)[ \t]*\([^\n;]*\)/gm)].map(m => m[1].toLowerCase()))
const text = (s: string) => s.replace(/"(\\.|[^"\\\n])*"/g, '""').replace(/\/\/.*$/gm, '')
function sound(gsc: string) {
  const q = text(gsc); for (const [a, b] of ['{}', '()', '[]']) assert.equal(q.split(a).length, q.split(b).length, 'unbalanced ' + a)
  assert.doesNotMatch(q, /undefined;|NaN|\[object/)
  for (const m of gsc.matchAll(/maps\\_fe::(\w+)/g)) assert.ok(known.has(m[1].toLowerCase()), 'runtime lacks ' + m[1])
  const own = [...q.replace(/\r/g, '').matchAll(/^(\w+)[ \t]*\([\w, ]*\)\s*\n\{/gm)].map(m => m[1]); assert.equal(new Set(own).size, own.length, 'a function is defined twice')
  for (const m of q.matchAll(/::(\w+);/g)) assert.ok(own.includes(m[1]) || known.has(m[1].toLowerCase()) || /main/.test(m[1]), 'no function ' + m[1])
}
/** one object of every kind to point at */
function world() {
  const p = newProject('Test', 49), O: Record<string, Obj> = {}; let i = 0
  for (const k of Object.keys(KINDS)) { if (k === 'building' || k === 'part') continue; const o = newObj(p, k, [(i % 6) * 420 - 1000, Math.floor(i / 6) * 420 - 1000, 0]); i++; if (KINDS[k].poly) o.d = { ...o.d, pts: [[o.p[0], o.p[1]], [o.p[0] + 300, o.p[1]]] }; p.objs.push(o); O[k] = o }
  p.talks.push({ id: 'k1', name: 'x', lines: [{ who: O.soldier.id, sound: '', text: 'Merhaba', anim: '', look: '', pause: 0, secs: 1 }] }); return { p, O }
}
function value(f: Field, O: Record<string, Obj>, ev: string): any {
  if (f.f === 'ref' || f.f === 'refs') { const t = f.to!, v = t.includes('talk') ? 'k1' : t.includes('event') ? ev : t.includes('door') ? O.house.id : t.includes('thing') ? O.prop.id : t.includes('unit') ? O.soldier.id : O[t.find(q => O[q])!]?.id ?? '@player'; return f.f === 'refs' ? [v] : v }
  if (f.f === 'text' || f.f === 'long') return f.k === 'code' ? 'wait (1);' : 'Deneme “şğü” "x"'; if (f.f === 'acts') return []; if (f.f === 'conds') return [{ t: 'elapsed', a: { sec: 5 } }, { t: 'hp', a: { op: '<=', n: 50 }, not: true }]; return f.def
}
test('a mission with one of everything compiles', () => { const { p } = world(), b = build(p, A); sound(b.gsc); assert.ok(b.stats.nodes > 20); assert.deepEqual(b.missing, []) })
for (const [name, L] of [['event', EVENTS], ['condition', CONDS], ['action', ACTS]] as const) test(`every ${name} compiles to clean script`, () => {
  for (const [k, B] of Object.entries(L)) { const { p, O } = world(), e = newEvent(p, 'start', defaults(EVENTS.start.f)), a = Object.fromEntries(B.f.map(f => [f.k, value(f, O, e.id)])); if (['loop', 'pick', 'iff', 'whilst'].includes(k)) a.acts = [{ t: 'wait', a: { sec: 1, rnd: 0 } }]
    if (name === 'event') e.on = { t: k, a }; if (name === 'condition') e.conds.push({ t: k, a } as any); e.acts.push(name === 'action' ? { t: k, a } : { t: 'wait', a: { sec: 1, rnd: 0 } }); p.events.push(e); try { sound(build(p, A, { trace: true }).gsc) } catch (x: any) { throw new Error(`${name} ${k}: ${x.message}`) } }
})
test('every interaction compiles', () => { for (const m of KINDS.use.fields[0].opts!) { const { p, O } = world(); O.use.d = { ...O.use.d, mode: m[0], kills: [O.house.id, O.wall.id, O.prop.id], blow: true, acts: [{ t: 'heal', a: {} }], obj: ['bomb', 'defuse'].includes(m[0]) ? '' : O.prop.id }; const b = build(p, A); sound(b.gsc); if (m[0] !== 'press' ) assert.match(b.gsc, /level\.fe_use/) } })
test('a house that falls is made of loose pieces with rubble', () => { const { p, O } = world(); O.use.d = { ...O.use.d, mode: 'bomb', kills: [O.house.id] }; const b = build(p, A), n = b.ents.filter(e => e.k.targetname === 'fe_' + O.house.id && e.k.classname === 'script_brushmodel'); assert.ok(n.length >= 4); for (const e of n) assert.ok(e.prims.length > 1); assert.equal(b.ents.filter(e => e.k.targetname === `fe_${O.house.id}_r`).length, 1) })
test('all 87 houses are made of whole pieces', () => { assert.equal(PRESET_HOUSES.length, 87); for (const h of PRESET_HOUSES) { const p = newProject(), o = newObj(p, 'house', [0, 0, 0], 0, h.d), H = buildHouse(o); assert.ok(H.prims.length > 14, h.id); for (const b of [...H.prims, ...H.doors.flatMap(d => d.prims)]) { assert.ok(b.faces.length >= 4, h.id); assert.ok(b.verts().length >= 4, h.id); for (const v of b.verts()) for (const [n, d] of b.planes()) assert.ok(v[0] * n[0] + v[1] * n[1] + v[2] * n[2] - d < .1, h.id + ' not convex') } assert.ok(H.nodes.length > 3); const D = doorsOf(o); assert.ok(D.length, h.id + ' has no door'); assert.equal(new Set(D.map(d => d.key)).size, D.length) } })
test('cover points: both sides of doors, side setting, switch', () => {
  const p = newProject(), o = newObj(p, 'house', [0, 0, 0]), g = new Ground(p), D = { model: () => null, building: () => null }, l = coversOf(o, g, D); assert.ok(l.length > 8); assert.ok(l.some(c => c.cls === 'node_cover_left') && l.some(c => c.cls === 'node_cover_right'))
  o.d.cv = { side: 'axis' }; assert.ok(coversOf(o, g, D).every(c => c.side === 'axis')); o.d.cv = { off: true }; assert.equal(coversOf(o, g, D).length, 0)
  for (const [k, L] of Object.entries(LINES)) { const w = newObj(p, 'wall', [0, 0, 0]); w.d = { ...w.d, line: k, h: (L as any).h ?? 40, pts: [[0, 0], [300, 0]] }; for (const c of coversOf(w, g, D)) assert.ok(Number.isFinite(c.o[0] + c.o[1] + c.o[2] + c.yaw)) }
})
test('a saved project opens unchanged', () => { const { p } = world(); p.events.push(newEvent(p, 'time', { sec: 5 })); const q = JSON.parse(JSON.stringify(p)); assert.deepEqual(q, p); assert.equal(build(q, A).gsc, build(p, A).gsc); assert.equal(build(q, A).map, build(p, A).map) })
test('packages are written and read back', () => { const d = fs.mkdtempSync(path.join(process.env.FE_TMP ?? os.tmpdir(), 'fe')), m = path.join(d, 'Main'); fs.mkdirSync(m); const big = Buffer.alloc(70000, 'abc'); fs.writeFileSync(path.join(m, 'pak0.pk3'), zip([{ name: 'maps/a.gsc', data: Buffer.from('main() {}') }, { name: 'maps/b.txt', data: big }])); const v = new Vfs(d); assert.equal(v.text('maps/a.gsc'), 'main() {}'); assert.ok(v.read('maps/b.txt')!.equals(big)); assert.equal(v.read('maps/none'), null); fs.rmSync(d, { recursive: true, force: true }) })
test('path points the game rejects are taken out, jumps in pairs', () => { const n = (c: string, o: string, x = '') => `{\n"classname" "${c}"\n"origin" "${o}"\n${x}}\n`, t = n('node_pathnode', '0 0 24') + n('node_pathnode', '100 0 24') + n('node_negotiation_begin', '200 0 24', '"target" "j"\n') + n('node_negotiation_end', '300 0 24', '"targetname" "j"\n') + n('light', '0 0 24'), r = dropFromText(t, [{ x: 100, y: 0, z: 24, dup: false }, { x: 200, y: 0, z: 24, dup: false }]); assert.equal(r.n, 3); assert.match(r.text, /light/); assert.match(r.text, /"0 0 24"/) })
test('sandbags lie along their line and give cover on both sides', () => {
  const p = newProject('t', 33), o = newObj(p, 'wall', [0, 0, 0]); o.d = { ...o.d, line: 'sandbag', pts: [[0, 0], [0, 400]] }; const g = new Ground(p), m = rowModels(o, g)
  for (const q of m) assert.equal(((q.ang[1] % 180) + 180) % 180, 0); assert.ok(m.every(q => q.p[1] >= 20 && q.p[1] <= 380) && m.some(q => q.model === 'sandbags_end01')); const c = coversOf(o, g, { model: () => null, building: () => null }); assert.ok(c.some(q => q.o[0] > 0) && c.some(q => q.o[0] < 0)); for (const q of c) assert.ok(Math.abs(q.o[0]) > 25)
})

test('two nodes that fall on one spot: the upper one is dropped', () => {
  const bad = badNodes('ERROR:  Duplicate linking nodes at 326.000000 -17422.000000 16.127567.  Removed dupe node or set DONTLINK.'), n = (z: number) => `{\n"classname" "node_cover_stand"\n"origin" "326 -17422 ${z}"\n}\n`
  const r = dropFromText(n(48.7) + n(184.7), bad); assert.equal(r.n, 1); assert.ok(r.text.includes('48.7') && !r.text.includes('184.7'))
})

test('caulk marks hide exactly the painted face', () => {
  const p = newProject(), o = newObj(p, 'block', [0, 0, 0], 0, { w: 100, l: 60, h: 40 }), n = (l: any[]) => l.flatMap(b => b.faces).filter((f: any) => f.sh === 'common/caulk').length, a = n(blockPrims(o)); o.d.caulk = [{ p: [10, 5, 40], n: [0, 0, 1] }]; assert.equal(n(blockPrims(o)), a + 1)
})

test('brackets of a script', async () => {
  const { bracketFault } = await import('../src/core/gsctext.ts')
  assert.equal(bracketFault('main ()\n{\n\tx = a[(1)]; // }\n\ty = "{";\n\t/* ( */\n}\n'), null); assert.equal(bracketFault('main ()\n{\n\tif (a\n}\n')?.line, 3); assert.equal(bracketFault('a = "x\n')?.line, 1); assert.equal(bracketFault('}')?.line, 1)
})
test('an original mission is written back unchanged, and moved entities move', async () => {
  const { entPlace, wholeEnts } = await import('../src/core/base.ts')
  const ents: any[] = [{ classname: 'worldspawn' }, { classname: 'actor_axis_x', origin: '10 20 30', angles: '0 90 0', targetname: 'a' }, { classname: 'node_pathnode', origin: '0 0 0' }, { classname: 'trigger_multiple', model: '*1' }], b: any = { ents, models: [{}, { mins: [100, 100, 0], maxs: [200, 300, 50] }] }
  const objs: any[] = [1, 3].map(i => { const w = entPlace(b, ents[i]); return { id: 'e' + i, t: 'ent', p: w.p, yaw: w.yaw, d: { i, keys0: { ...ents[i] } } } })
  assert.deepEqual(wholeEnts(b, objs), ents); objs[0].p = [15, 20, 30]; objs[1].p = [150, 200, 8]; const r = wholeEnts(b, objs); assert.equal(r[1].origin, '15 20 30'); assert.equal(r[3].origin, '0 0 8'); assert.equal(wholeEnts(b, [objs[0]]).length, 3)
})

test('every ready scene fits together', async () => {
  const { SCENES, layScene } = await import('../src/core/setpieces.ts'), { newProject } = await import('../src/core/defaults.ts'), { ACTS, EVENTS } = await import('../src/core/blocks.ts'), { KINDS } = await import('../src/core/schema.ts')
  for (const S of SCENES) {
    const p = newProject(), { O, E, K } = layScene(p, S, 0, 0, a => a), ids = new Set([...O, ...E, ...K].map(o => o.id)); assert.ok(O.length + E.length > 0, S.id)
    const ref = (v: any, fs: any[]) => { for (const f of fs) { const x = v[f.k]; if (f.f === 'ref' && x && !x.startsWith('@') && !x.startsWith('#')) assert.ok(ids.has(x.split(':')[0]), `${S.id}: ${f.k}=${x}`); if (f.f === 'sel' && x !== undefined && f.k !== 'n' && typeof x === 'string' && !(f.show && !f.show(v))) assert.ok(f.opts.some((q: any) => String(q[0]) === x), `${S.id}: ${f.k}=${x}`) } for (const k of Object.keys(v)) assert.ok(fs.some(f => f.k === k) || ['bays', 'plan', 'dset', 'links', 'pts', 'acts', 'group', 'host', 'winset', 'pitch', 'rest'].includes(k), `${S.id}: unknown ${k}`) }
    for (const o of O) { ref(o.d, KINDS[o.t].fields); if (o.t === 'brk') assert.ok(ids.has(o.d.host), `${S.id}: hole without a wall`) } for (const e of E) { ref(e.on.a, EVENTS[e.on.t].f); for (const a of e.acts) ref(a.a, ACTS[a.t].f) }
  }
})

test('wreckage: sound pieces, blocked doors stay shut, nobody walks through a heap', () => {
  const base = { style: 'brick', w: 512, l: 384, fl: 2, roof: 'none', use: 'home', rooms: 1, stairs: true, damage: 3, seed: 5 }, mk = (d: any) => buildHouse({ id: 'r', t: 'house', name: '', p: [0, 0, 0], yaw: 0, d: { ...base, ...d } } as any)
  const h = mk({ rub: 3, burn: 'full', hfire: 4, hsmoke: 'heavy' }), H = h.ruin.heaps
  assert.ok(H.length > 3 && h.ruin.marks.length > 3 && h.ruin.fires.filter(f => f.fx.startsWith('fire/')).length === 4)
  for (const b of h.ruin.prims) { const v = b.verts(); assert.ok(v.length >= 4 && v.every(q => q.every(Number.isFinite))) }
  assert.ok(!h.nodes.some(n => H.some(q => Math.abs(q.z - n[2]) < 40 && Math.hypot(q.x - n[0], q.y - n[1]) < q.r)))
  const open = mk({}).doors.length, shut = mk({ dkind: 'blocked' }); assert.ok(open > 0 && shut.doors.length === 0 && shut.ruin.prims.some(b => b.faces[0].sh === 'common/clip'))
  assert.equal(JSON.stringify(mk({}).props), JSON.stringify(mk({ rub: 0, burn: 'none', hfire: 0 }).props))
  const r = buildingRuin({ d: { rub: 2, burn: 'some', hfire: 2, hsmoke: 'heavy' } } as any, [-200, -200, 200, 200], [[0, 0, 0], [130, 0, 0], [-130, 40, 0], [0, 120, 136]])
  assert.ok(r.heaps.length > 1 && r.fires.length === 3 && r.fires.every(f => f.p.every(Number.isFinite)))
})

test('“at the same time” holds for loops, picks and own code', () => {
  const p = newProject('bg', 1); newObj(p, 'player', [0, 0, 0], 0); const e = newEvent(p, 'start', {})
  for (const [t, a] of [['loop', { n: 2, acts: [] }], ['pick', { acts: [{ t: 'win', a: {} }] }], ['code', { code: 'wait (1);' }]] as const) e.acts.push({ t, a: { ...defaults(ACTS[t].f), ...a }, bg: true } as any)
  p.events.push(e); const g = build(p, A).gsc; sound(g); assert.equal((g.match(/self thread \w+ \(\);/g) ?? []).length, 3)
})

test('a voice picked as background sound becomes one without a place', () => {
  const V: Assets = { ...A, alias: n => [n + ',,v/x.wav,1,,,,200,3000,voice,streamed,,,,a,'] }, p = newProject('ses', 1); p.map = 'fe_t'; newObj(p, 'player', [0, 0, 0], 0)
  const e = newEvent(p, 'start', {}); e.acts.push({ t: 'ambient', a: { m: 'voice_1' } }, { t: 'music', a: { m: 'wav:Benim.wav' } }); p.events.push(e); const b = build(p, V), row = (n: string) => b.csv.split('\r\n').find(r => r.startsWith(n + ','))!.split(',')
  assert.match(b.gsc, /a_ambient \("fe_bg_voice_1"\)/); assert.equal(row('fe_bg_voice_1')[9], 'local'); assert.equal(row('fe_bg_voice_1')[8], ''); assert.equal(row('fe_bg_benim')[9], 'local')
})

test('a tool that dies without a word runs again, one that names its error does not', async () => {
  const f = path.join(os.tmpdir(), `fe_run_${process.pid}`), go = (say: string) => run(process.execPath, ['-e', `const fs = require('fs'); const n = fs.existsSync(${JSON.stringify(f)}) ? 1 : 0; fs.writeFileSync(${JSON.stringify(f)}, ''); console.log(n ? 'done' : '${say}'); process.exit(n ? 0 : 3)`], os.tmpdir(), () => { })
  try { assert.deepEqual([(await go('writing')).code, fs.rmSync(f), (await go('ERROR: bad brush')).code], [0, undefined, 3]) } finally { fs.rmSync(f, { force: true }) }
})

test('a door with a bomb keeps its own fuse and knows its other wing', () => {
  const h = PRESET_HOUSES.find(q => q.id === 'us_stable')!, p = newProject('kapi', 33); newObj(p, 'player', [0, 0, 0], 0); const o = newObj(p, 'house', [0, 0, 0], 0, { ...h.d, dset: { '0-0-2': { kind: 'bomb', dfuse: 5 } } }); p.objs.push(o)
  const e = newEvent(p, 'start', {}); e.acts.push({ t: 'breakdoor', a: { o: o.id, how: 'charge' } }); p.events.push(e); const g = build(p, A).gsc.replaceAll('\r', ''); sound(g)
  const d = g.split('d = spawnstruct();').find(q => q.includes(`fe_door["fe_d_${o.id}:0-0-2l"]`))!; assert.match(d, /kind = "bomb"/); assert.match(d, /fuse = 5;/); assert.ok(d.includes(`mate = "fe_d_${o.id}:0-0-2r"`)); assert.match(g, /explosivepack_objective/); assert.match(g, /precacheshader ..hudStopwatch/)
})

test('an event about one man does not end with him', () => {
  const p = newProject('biz', 33); newObj(p, 'player', [0, 0, 0], 0); const e = newEvent(p, 'start', {}); e.acts.push({ t: 'kill', a: { u: '@self' } }, { t: 'code', a: { code: 'self.x = 1;' } }); p.events.push(e); const g = build(p, A).gsc.replaceAll('\r', ''); sound(g)
  assert.match(g, /who = maps\\_fe::actor \(who\);\n\s+who do_/); assert.match(g, /fe_me own_1 \(\);/)
})
test('flak guns: every kind, with and without a crew', () => {
  for (const gun of Object.keys(GUNS)) for (const men of [undefined, CREWS[gun].map(() => '')]) for (const job of ['sky', 'target', 'hold']) {
    const p = newProject('Flak', 33), o = newObj(p, 'flak', [0, 0, 0], 30, { gun, men, job, hp: 700 }), e = newEvent(p, 'dead', { u: o.id }); p.objs.push(o); e.acts = [{ t: 'gun', a: { o: o.id, job: 'blow', t: '' } }, { t: 'go', a: { u: o.id, w: '', pace: '' } }]; p.events.push(e); const b = build(p, A); sound(b.gsc)
    assert.match(b.gsc, /g\.hp = 700;/); assert.match(b.gsc, new RegExp(`g\\.crew = ${men ? 0 : CREWS[gun].length};`)); assert.match(b.gsc, new RegExp(`g\\.usable = ${GUNS[gun].use ? 1 : 0};`)); assert.equal((b.map.match(/"classname" "actor_/g) ?? []).length, men ? 0 : CREWS[gun].length); assert.doesNotMatch(b.gsc, /_panzer::main|_flak::main/)
  }
})
test('one empty place on a gun keeps the others in their own place', () => { const p = newProject('Flak', 33), o = newObj(p, 'flak', [0, 0, 0], 0, { gun: 'f88', men: ['axis_wehrmacht_soldier_mp40', '', 'axis_wehrmacht_soldier_mp40', ''] }); p.objs.push(o); const s = build(p, A).gsc; assert.match(s, /g\.seat\[0\] = 0;/); assert.match(s, /g\.seat\[1\] = 2;/); assert.match(s, /g\.crew = 2;/) })
test('opening text, countdown and the event that stops it', () => {
  const p = newProject('Baslangic', 33), job = newEvent(p, 'signal', { name: 'is' }), e = newEvent(p, 'start', defaults(EVENTS.start.f)); job.acts = [{ t: 'heal', a: {} }]
  e.acts = [{ t: 'intro', a: { ...defaults(ACTS.intro.f), text: 'Birinci\nIkinci' } }, { t: 'timer', a: { ...defaults(ACTS.timer.f), sec: 30, text: 'Kalan: ', fail: 'lose', ltext: 'Gec kaldin', until: job.id } }]; p.events.push(job, e); const s = build(p, A).gsc; sound(s)
  assert.match(s, new RegExp(`a_timer \\(30, "t\\d+", "right", "lose", "t\\d+", "${job.id}"\\)`)); assert.match(s, /fe_line\["t\d+"\]\[1\]/); assert.match(s, /fe_quote\["t\d+"\] = "@/); assert.match(s, /maps\\_fe::a_black \(1, 0\);/)
})
test('pulsing copies, stars and jobs over walls', async () => {
  const { newProject, newObj, newEvent } = await import('../src/core/defaults.ts'), { ACTS } = await import('../src/core/blocks.ts'), { defaults } = await import('../src/core/schema.ts'), { build, glowModel } = await import('../src/core/compile.ts'), { parseXModel } = await import('../src/core/xmodel.ts')
  const p = newProject('x', 33), O = (t: string, x: number, d: any = {}) => { const o = newObj(p, t, [x, 0, 0], 0, d); p.objs.push(o); return o }, act = (t: string, a: any) => ({ t, a: { ...defaults(ACTS[t].f), ...a } })
  O('player', -200); const box = O('prop', 0, { model: 'ammo_panzerfaust_box1', live: true, glow: 'yellow' }), item = O('item', 60, { item: 'panzerfaust' }), tank = O('vehicle', 300, { veh: 'tiger' }), climb = O('climb', 500, { how: 'fence_climb' }), men = O('soldier', 450, { count: 2 }), e = newEvent(p, 'start', {}); void box
  e.acts = [act('obj', { n: 1, text: 'Yok et', p: tank.id, star: 'also', opt: true, pre: 'Ek:' }), act('glow', { o: item.id, on: true }), act('hop', { u: men.id, o: climb.id, then: 'attack' })]; p.events.push(e); const b = build(p, A)
  assert.match(b.str, /"Ek: Yok et"/); assert.equal(b.glow.length, 2); assert.match(b.gsc, /glow_def \("\w+", "xmodel\/fe_glow_yellow_10_ammo_panzerfaust_box1", 1\)/); assert.match(b.gsc, new RegExp(`fe_climb\\["${climb.id}"\\]`)); assert.match(b.map, new RegExp(`"targetname" "fe_${item.id}"`))
  const f = (n: number) => { const q = Buffer.alloc(4); q.writeFloatLE(n); return q }, z = (x: string) => Buffer.from(x + '\0', 'latin1'), src = new Uint8Array(Buffer.concat([Buffer.from([14, 0]), ...[-1, -1, 0, 1, 1, 2].map(f), f(0), z('box0'), f(300), z('box1'), f(0), z(''), Buffer.alloc(4), Buffer.from([1, 0, 0, 0, 2, 0, 0, 0]), Buffer.alloc(2 * 48 + 36), Buffer.from([2, 0]), z('wood@a.dds'), z('b.dds'), Buffer.from([1, 0]), z('c.dds')])), was = parseXModel(src), now = parseXModel(glowModel(src, 'fe_glow_yellow_10')); assert.deepEqual(now.lods.map(l => l.name), was.lods.map(l => l.name)); assert.ok(now.lods.every((l, i) => l.skins.length === was.lods[i].skins.length && l.skins.every(k => k === 'fe_glow_yellow_10.dds')))
})

test('covers of one side share bad places without touching the others', async () => {
  const { coverGroups } = await import('../src/core/compile.ts'), a = (x: number, y: number, side: string) => ({ o: [x, y, 0] as [number, number, number], side })
  const row = [0, 64, 128, 192, 256, 320].map(x => a(x, 0, 'axis')), g = coverGroups(row, row); assert.ok(g.length <= 2, String(g.length)); for (const c of row) assert.ok(g.some(q => Math.hypot(q.o[0] - c.o[0], q.o[1] - c.o[1]) <= q.r + .01))
  const both = [...row, a(96, 40, 'both')], h = coverGroups(row, both); for (const q of h) assert.ok(Math.hypot(q.o[0] - 96, q.o[1] - 40) >= q.r + 30, 'reaches a free cover')
})

test('a one-sided wall is watched along its whole length', async () => {
  const { evenLine } = await import('../src/core/compile.ts'), ring = Array.from({ length: 61 }, (_, i) => [Math.cos(i / 30 * Math.PI) * 900, Math.sin(i / 30 * Math.PI) * 900] as [number, number]), e = evenLine(ring, 32)
  assert.equal(e.length, 33); assert.ok(Math.hypot(e[32][0] - 900, e[32][1]) < .01); for (const q of e) assert.ok(Math.abs(Math.hypot(...q) - 900) < 6)
  assert.deepEqual(evenLine([[0, 0], [100, 0]], 1), [[0, 0], [100, 0]])
})
