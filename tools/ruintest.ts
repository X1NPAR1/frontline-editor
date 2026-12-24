/** Test map of wreckage: burnt and rubble-filled houses, blocked doors, a ready building, heaps, fires, smoke. node tools/ruintest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Yıkıntı denemesi', 65); p.map = 'fe_yikik'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }, H = (id: string, x: number, y: number, d: any = {}) => O('house', x, y, 0, { ...structuredClone(PRESET_HOUSES.find(q => q.id === id)!.d), ...d })
const a = (t: string, x: any = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x } }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT yik_${n}");\nwait (0.4);`), see = (x: number, y: number, z: number, yaw: number, pitch = 5) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`)
O('player', 0, -1500, 90, {})
const burnt = H('ru_ruin2', -1400, 0), ruin = H('us_ruin2', -500, 0), block = H('us_ruin1', 400, 0, { dkind: 'blocked', hfire: 2 }), flats = H('ru_ruin1', 1400, 0), old = O('building', -1200, 1500, 0, { b: 'ruina', rub: 2, burn: 'some', hfire: 2, hsmoke: 'heavy' })
O('rubble', 0, -900, 0, { mat: 'brick', w: 300, l: 200, h: 60, burn: true, hfire: 3, hfk: 'big', hsmoke: 'heavy' }); O('rubble', 420, -900, 30, { mat: 'stone', w: 160, l: 130, h: 34 }); const off = O('rubble', -420, -900, 0, { mat: 'grey', w: 180, l: 150, h: 40, hfire: 2, hoff: true })
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); const front = (o: Obj, n: string, z = 90) => [see(o.p[0], o.p[1] - 640, z, 90, 0), w(2), shot(n)], inside = (o: Obj, n: string, dx = -60, dy = 90, yaw = 330) => [see(o.p[0] + dx, o.p[1] + dy, 14, yaw, 12), w(1.2), shot(n)]
e.acts = [w(3), a('god', { u: '@player', on: true }), code('level.player takeallweapons();'), ...front(burnt, '1'), ...inside(burnt, '2'), ...front(ruin, '3'), ...inside(ruin, '4'), ...front(block, '5'), see(block.p[0], block.p[1] - 260, 20, 90, 5), w(.5), shot('6'), code('println ("FE YURU");'), w(4), code('println ("FE CHK kapidan gecemez ", level.player.origin);'), ...front(flats, '7', 160), ...inside(flats, '8'),
  see(0, -1300, 60, 90, 5), w(2.5), shot('9'), a('toggle', { o: off.id, on: true }), see(-420, -1200, 60, 90, 8), w(2.5), shot('10'), see(old.p[0], old.p[1] - 800, 120, 90, 0), w(3), shot('11'), code('println ("FE CHK bitti");'), a('win')]; p.events.push(e)
const d = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, d, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, d, 'fast', () => { }); console.log(r.warn ?? '')
