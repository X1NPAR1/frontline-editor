import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { KINDS, defaults } from '../src/core/schema.ts'
import { Ground, rowModels } from '../src/core/world.ts'
import { airModel } from '../src/core/compile.ts'
import { parseXModel } from '../src/core/xmodel.ts'
import { newProject } from '../src/core/defaults.ts'
import { buildHouse } from '../src/core/house.ts'
import { houseNet } from '../src/core/ways.ts'
const gsc = fs.readFileSync(new URL('../game/_fe.gsc', import.meta.url), 'latin1').replace(/\r/g, '')
const fn = (n: string) => gsc.match(new RegExp(`^${n} ?\\([^]*?^}`, 'm'))?.[0] ?? assert.fail(n)
test('two orders to take the same house do not fight over the men, and nobody is taken back from a later order', () => {
  const f = fn('a_capture'); assert.ok(f.includes('fe_captop < mark')); assert.ok(!/fe_cap != mark/.test(f)); assert.ok(f.includes('undefined, list)'), 'only those who still take the house stay in it'); assert.ok(fn('cap_again').includes('fe_did.kind == "capture"'))
})
test('men called to a cover do not wait for the last one of them', () => {
  for (const n of ['a_cover', 'a_covnear']) { assert.ok(fn(n).includes('cover_call')); assert.ok(!fn(n).includes('bring_men')) } assert.ok(fn('dress').includes('cover_new (u.fe_covnext)')); assert.ok(!fn('cover_call').includes('wait'))
})
test('the man at the gun goes back to it, however near somebody is', () => { assert.ok(!fn('gun_stay').includes('foe_near')) })
test('a relief born behind a wall jumps later too, and goes on with his order', () => {
  assert.ok(fn('task').includes('relief_shut')); const f = fn('relief_shut'); assert.ok(f.includes('take_over (d)')); assert.ok(f.includes('fe_hopped')); assert.ok(fn('siege_jump').includes('fe_hoplost'), 'a jump that did not happen is tried again')
})
test('the way through a narrow passage keeps clear of the covers in it', () => {
  const o = { id: 'h', t: 'house', name: '', p: [0, 0, 0], yaw: 0, d: { ...defaults(KINDS.house.fields), w: 736, l: 512, fl: 1, stairs: false, use: 'empty', bays: { '2-0-3': 2 }, plan: { floors: [{ walls: [{ id: 1, dir: 'x', c: 188, a: -40, b: 356, holes: [] }], rooms: [], items: [] }] } } } as never
  const h = buildHouse(o), w = houseNet(o, h).ways.filter(n => n[0] < -40 && n[0] > -170 && n[1] > 170); assert.ok(w.length); assert.ok(w.some(n => h.covers.every(c => Math.hypot(c.o[0] - n[0], c.o[1] - n[1]) >= 34)), JSON.stringify(w))
})
test('a row of shrubs stops men where its stems are and leaves no gap', () => {
  for (const dens of [100, 300]) { const o = { id: 'w', t: 'wall', name: '', p: [0, 0, 0], yaw: 0, d: { ...defaults(KINDS.wall.fields), line: 'bushes', dens, pts: [[0, 0], [900, 0]] } } as never, l = rowModels(o, new Ground(newProject('x', 17), () => null))
    assert.ok(l.length > 5); assert.ok(l.every(m => m.core! >= 24 && m.core! < 75), String(l[0].core)); const x = l.map(m => m.p[0]).sort((a, b) => a - b); assert.ok(x.every((v, i) => !i || v - x[i - 1] - 2 * l[0].core! < 30)) }
})
test('a model one walks through keeps everything but the shape that stops people', () => {
  const s = (t: string) => Buffer.from(t + '\0'), n = (v: number) => { const b = Buffer.alloc(4); b.writeUInt32LE(v); return b }, head = Buffer.concat([Buffer.from([14, 0]), Buffer.alloc(24), n(0), s('lod0'), n(0), s(''), n(0), s(''), n(0)]), tail = Buffer.concat([Buffer.from([1, 0]), s('skin.dds')])
  const full = Buffer.concat([head, n(1), n(2), Buffer.alloc(2 * 48 + 36, 7), tail]), bare = airModel(full); assert.equal(parseXModel(full).collTris, 2); const q = parseXModel(bare); assert.equal(q.collTris, 0); assert.deepEqual(q.lods[0].skins, ['skin.dds'])
})
test('a house that is clear already does not take back who follows by now, and followers come out with the player', () => {
  const f = fn('a_capture'); assert.ok(f.indexOf('clean &&') > 0 && f.indexOf('clean &&') < f.indexOf('fe_captop < mark')); assert.ok(f.includes('fe_capof[o + "/" + u]')); const c = fn('follow_covers'); assert.ok(c.includes('roof != under')); assert.ok(c.indexOf('fe_folout = 1') < c.indexOf('cover_pick (')); assert.ok(fn('newtask').includes('fe_folout = undefined')); assert.ok(fn('cover_pick').includes('self.fe_folout')); assert.ok(c.includes('cover_apart (n, p)')); assert.ok(c.includes('cover_roof (n)') && fn('cover_pick').includes('cover_roof (all[i])'))
})
test('an order given to the man at the door counts when the door is open', () => { const i = gsc.indexOf('FE KICK keeps'); assert.ok(i > 0); assert.ok(gsc.slice(i - 200, i).includes('isdefined (men[i].fe_did)')); assert.ok(gsc.slice(i, i + 160).includes('after_job (w)')) })
test('who was busy when a house was to be taken and got another order since is not taken along', () => { assert.ok(fn('did').includes('q.since = gettime()')); assert.ok(fn('a_capture').includes('fe_did.since > begin')) })
