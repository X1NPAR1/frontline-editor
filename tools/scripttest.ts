/** Test map for the scenes taken from the original missions. node tools/scripttest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Orijinal sahneler', 49); p.map = 'fe_orj'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.7);`), see = (x: number, y: number, z: number, yaw: number, pitch = 5) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`)
O('player', 0, 0, 0, { chute: true })
const lead = O('soldier', 600, 300, 180, { ai: 'ally_airborne_officer_thompson', hero: 'foley', god: true, task: 'hold' }), men = O('soldier', 500, -300, 180, { ai: 'ally_airborne_garand_82nd', count: 6, task: 'hold' }), mid = O('point', 500, 0)
const para = O('soldier', 700, -700, 90, { ai: 'ally_airborne_garand_82nd', count: 3, task: 'hold', chute: true, start: 'event', born: 'any' }), drager = O('soldier', -300, 700, 0, { ai: 'ally_airborne_garand_82nd', task: 'hold' }), hurt = O('soldier', -100, 900, 0, { ai: 'ally_airborne_garand_82nd', task: 'hold' }), safe = O('point', 500, 900)
const run = O('soldier', -500, -300, 0, { ai: 'ally_russianarmy_mosin', task: 'hold' }), boss = O('soldier', -500, -100, 0, { ai: 'ally_russianarmy_ppsh', task: 'hold' }), a1 = O('point', -1200, 1600), a2 = O('point', 1200, 1600), lamp = O('prop', 900, 900, 200, { model: 'searchlight_large_on', live: true }), box = O('prop', 300, 200, 0, { model: 'crate_misc1', live: true }), zone = O('zone', -1500, -1500, 0, { w: 300, l: 300 }), foes = O('soldier', 2300, -2300, 0, { count: 3, task: 'hold', calm: true })
const w1 = O('wp', 900, 1500, 0, { pace: 'walk' }), w2 = O('wp', 1700, 1500, 180, { pace: 'walk' }); w1.d.links = [{ to: w2.id, w: 1 }]; w2.d.links = [{ to: w1.id, w: 1 }]; O('soldier', 800, 1450, 0, { count: 3, task: 'patrol', wp: w1.id, calm: true })
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); e.acts = [w(1.2), shot('o_inis'), w(9), see(1300, 1250, 0, 90, 2), shot('o_devriye1'), w(1), shot('o_devriye2'), a('god', { u: '@player', on: true }), a('objleft', { n: 1, text: 'Kalan dusman:', u: foes.id }),
  a('skyflak', { p: a2.id, sec: 60 }), a('search', { o: lamp.id, on: true }), a('bob', { o: box.id }), a('reverb', {}), a('blink', { p: mid.id }),
  see(400, -40, 8, 0), a('circle', { u: men.id, w: lead.id, p: mid.id, near: 200 }), w(1), shot('o_halka1'), see(420, -330, 90, 65, 14), shot('o_halka2'), a('circle', { u: men.id, w: lead.id, p: mid.id, shape: 'half', near: 0 }), w(1), shot('o_yarim'), a('circle', { u: men.id, w: lead.id, p: mid.id, shape: 'rows', near: 0 }), w(1), shot('o_sira'), a('dismiss', { u: men.id }),
  see(500, -1200, 60, 70, -12), a('spawn', { u: para.id }), w(3.5), shot('o_par1'), w(2), shot('o_par2'), w(1.5), shot('o_par3'), w(3),
  see(150, 500, 60, 100, 5), a('drag', { u: drager.id, w: hurt.id, p: safe.id }, true), w(6), shot('o_yarali1'), w(4), shot('o_yarali2'), see(-800, -200, 30, 0), a('execute', { u: boss.id, t: run.id }), shot('o_vur'),
  see(0, 300, 60, 90, -12), a('airraid', { p: a1.id, q: a2.id }), w(1.6), shot('o_ucak1'), w(1), shot('o_ucak2'), w(1), shot('o_ucak3'), w(5), a('airraid', { p: a1.id, q: a2.id, how: 'strafe', n: 1, h: 700 }), w(3), shot('o_tara'), w(5), a('leash', { z: zone.id, mode: 'stay', sec: 3, text: 'Geri don' }), w(6), a('leash', { z: zone.id, mode: 'off' }), a('kill', { u: foes.id }), w(2), code('println ("FE CHK bitti");'), a('win')]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.errors ?? '', r.step ?? '')
