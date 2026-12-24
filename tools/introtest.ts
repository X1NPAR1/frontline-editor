/** Opening text, fades, the countdown and tank hunters who are called in. node tools/introtest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Baslangic', 65); p.map = 'fe_sayac'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.35);`), see = (x: number, y: number, z: number, yaw: number, pitch = 5) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`)
O('player', 0, -1200, 90)
const G = 'ally_airborne_garand_82nd', tk = O('vehicle', 0, 200, 0, { veh: 'tiger', fire: 'never', mgfire: 'never' }), men = O('soldier', -900, -500, 0, { ai: G, count: 2, start: 'event', born: 'any' }), w2 = O('wp', -900, 900, 0), w1 = O('wp', -500, 700, 0, { links: [{ to: w2.id, w: 1 }] })
const L = (n: string) => code(`println ("FE CHK ${n}");`), on = (t: string, x: any, acts: Act[]) => { const e = newEvent(p, t, { ...defaults(EVENTS[t].f), ...x }); e.acts = acts; p.events.push(e); return e }
const job = on('dead', { u: tk.id }, [L('tank gitti')]); on('faded', { how: 'clear' }, [L('olay faded clear')]); on('faded', { how: 'dark' }, [L('olay faded dark')]); on('timeok', {}, [L('olay timeok')]); on('timeup', {}, [L('olay timeup')])
const TX = 'Tank avi\n6 Haziran 1944 - 05:20\nNormandiya, Fransa'
if (process.env.LOSE) on('start', {}, [w(6), a('timer', { sec: 5, text: 'Kalan sure: ', fail: 'lose', ltext: 'Tank zamaninda yok edilemedi' })])
else on('start', {}, [a('intro', { text: 'Ilk ekran', sec: 8 }), a('god', { u: '@player', on: true }), code('level.player takeallweapons();'),
  a('intro', { text: TX, sec: 2, out: 2 }, true), w(2.2), shot('i_stock'), w(1.7), shot('i_acilis'), w(3), a('intro', { text: TX, how: 'corner', sec: 1 }, true), w(4.3), shot('i_kose'), w(4),
  a('timer', { sec: 60, text: 'Kalan sure: ', fail: 'lose', ltext: 'Tank zamaninda yok edilemedi', until: job.id }), see(-700, -450, 4, 40, 0), w(1), shot('i_sayac'),
  a('tankhunt', { u: men.id, v: tk.id, w: w1.id, sec: 3 }, true), w(9), shot('i_av1'), w(4), shot('i_av2'), w(4), shot('i_av3'), w(4), shot('i_av4'), w(4), shot('i_av5'), w(7), code(`l = maps\\_fe::ents ("${men.id}");\nfor (i = 0; i < l.size; i++)\n\tprintln ("FE CHK avci ", l[i].origin, " can ", l[i].health);`), shot('i_av6'),
  a('black', { on: true, sec: 1 }), w(.5), a('black', { on: false, sec: 1 }), a('timer', { sec: 4, text: 'Kalan sure', spot: 'top', fail: 'lose', ltext: 'Tank zamaninda yok edilemedi' }), w(1), shot('i_ust'), w(3.6), shot('i_kayip1'), w(1.5), shot('i_kayip2'), w(1.5), shot('i_kayip3')])
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.warn ?? '')
