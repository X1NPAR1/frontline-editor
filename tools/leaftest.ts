/** A breakable part over shutters and doors takes them along; an empty machine gun lets its butt sink. node tools/leaftest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { check } from '../src/core/check.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse } from '../src/core/house.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { placeOf } from '../src/core/posts.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
import { putWin } from '../src/core/windows.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))); let p = newProject('Panjur', 81); p.map = 'fe_panjur'
const O = (t: string, x: number, y: number, z = 0, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, z], yaw, d); p.objs.push(o); return o }
O('player', 0, -900, 0, 90); const ev = O('house', 0, 0, 0, 0, { w: 640, l: 448, fl: 2, rooms: 2, stairs: true, style: 'village', dkind: 'use' })
const front = buildHouse(ev).wins.filter(w => w.p[1] < -200), doors = placeOf(ev, null).doors.filter(d => !d.inner); console.log(front.map(w => w.key + ' ' + w.p.map(Math.round)).join(' | ')); console.log(JSON.stringify(doors).slice(0, 700))
for (const w of front) p = putWin(p, ev.id, w.key, { shut: 'closed', move: 'key' })
const rect = (a: number, b: number, c: number, d: number) => [[a, b], [c, b], [c, d], [a, d]], up = front.filter(w => w.p[2] > 130), W = up[0], brk = (x: number, z: number, w: number, h: number) => O('brk', x, -224, z, 270, { by: 'blast', depth: 40, host: ev.id, pts: rect(-w / 2, -h / 2, w / 2, h / 2) })
const ust = brk(W.p[0], W.p[2] + 34, 120, 110), D = [...(doors as any[])].sort((a, b) => a.p?.[1] - b.p?.[1])[0], kx = D?.p?.[0] ?? 0, kapi = brk(kx, 60, 110, 116), G = up[up.length - 1], mg = O('mg', G.p[0], -221, G.p[2] + 1, 270, { manned: false }), yer = O('mg', 500, -500, 40, 270, { manned: false }); O('block', 500, -500, 0, 0, { w: 60, l: 24, h: 40 })
const asker = O('soldier', 500, -300, 0, 270, { ai: 'axis_wehrmacht_soldier_kar98k', count: 1, task: 'stay', start: 'event', born: 'any', calm: true })
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }); let n = 0
const see = (x: number, y: number, z: number, yaw: number, pit = 0) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pit}, ${yaw}, 0));\nwait (0.4);\nprintln ("FE SHOT pj_${++n}");\nwait (0.4);`), gun = (s: string) => code([mg, yer].map(m => `g = getent ("fe_${m.id}", "targetname");\nprintln ("FE CHK ${s} ${m.id} namlu ", (g gettagorigin ("tag_flash")) - g.origin, " dipcik ", (g gettagorigin ("tag_butt")) - g.origin);`).join('\n'))
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); e.acts = [w(2), a('god', { u: '@player', on: true }), code('level.player.ignoreme = true;\nlevel.player takeallweapons();'), gun('bas'), see(0, -620, 4, 90, -8), see(640, -640, 4, 135, 0), code(`level thread maps\\_fe::boom ((${W.p[0]}, -250, ${W.p[2] + 34}), 120, 200, "rocket");`), w(.5), see(W.p[0] + 60, -560, 4, 98, -14), w(2), code(`level thread maps\\_fe::boom ((${kx}, -260, 50), 120, 200, "rocket");`), w(.5), see(kx + 60, -520, 4, 98, 0), w(2.5), see(0, -620, 4, 90, -8),
  a('spawn', { u: asker.id }), a('mg', { u: asker.id, m: yer.id }), w(3), gun('basinda'), see(640, -640, 4, 135, 0), code(`l = level maps\\_fe::ents ("${asker.id}");\nl[0] dodamage (l[0].health + 500, l[0].origin);`), w(5), gun('sonra'), see(640, -640, 4, 135, 0), w(1), a('win')]; p.events.push(e)
for (const i of check(p, A)) console.log(i.lv, i.m[0])
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.warn ?? '', r.errors ?? '')
void kapi; void ust
