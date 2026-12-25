/** Every outer door swings away from the man who kicks it: inwards from outside, outwards from inside. node tools/doorsidetest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse } from '../src/core/house.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Kapi yonu', 97); p.map = 'fe_kapiyon'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg: false }), w = (sec: number) => a('wait', { sec, rnd: 0 })
const from = process.env.FILE ? JSON.parse(fs.readFileSync(process.env.FILE, 'utf8')).objs.find((o: Obj) => o.t === 'house').d : PRESET_HOUSES[0].d
O('player', 0, -2600, 90); let n = 0
for (const yaw of [0, 90, 200]) for (const inside of [false, true]) { const probe = O('house', -2400 + n * 900, 0, yaw, { ...from, dkind: 'locked', dset: {} }), D = buildHouse(probe).doors.filter((d: any) => { const q = d.mid; return q[2] < 40 && (Math.abs(Math.abs(q[0]) - probe.d.w / 2) < 24 || Math.abs(Math.abs(q[1]) - probe.d.l / 2) < 24) }), f = yaw * Math.PI / 180
  D.slice(0, 2).forEach((d: any, i: number) => { // from outside: a man who begins behind the house, so that he stands on the wrong side of the plane of the door
    const m = d.mid, l = inside ? [m[0] * .5, m[1] * .5 + (i ? 30 : -30)] : [-Math.sign(Math.round(m[0] / 40)) * 330 + i * 60, -Math.sign(Math.round(m[1] / 40)) * 300 + i * 60], x = probe.p[0] + l[0] * Math.cos(f) - l[1] * Math.sin(f), y = l[0] * Math.sin(f) + l[1] * Math.cos(f)
    const s = O('soldier', x, y, 0, { ai: i ? 'axis_wehrmacht_soldier_kar98k' : 'ally_airborne_garand_82nd', count: 1, calm: true, spare: true, start: 'event', born: 'any', task: 'stay' }), e = newEvent(p, 'start', defaults(EVENTS.start.f), 'k' + s.id); e.acts = [w(2 + i * 9), a('spawn', { u: s.id }), w(1), a('kick', { u: s.id, o: `${probe.id}:${d.key}` }), a('code', { code: `println ("FE YON ${probe.id}:${d.key} ${inside ? 'iceriden' : 'disaridan'}");` }), a('kill', { u: s.id })]; p.events.push(e) }); n++ }
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'son'); e.acts = [a('god', { u: '@player', on: true }), w(40), a('win')]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); await compileMap(p, q, dirs, 'fast', () => { })
