/** Interactions: bomb that brings a house down, radio broken by hand and by bullets, lever, live charge, riding a vehicle. node tools/usetest.ts "<game>" */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { check } from '../src/core/check.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Etkilesim denemesi', 49); p.map = 'fe_etkilesim'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}, name = ''): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d, name); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), say = (x: string) => code(`println ("FE CHK ${x}");`)
O('player', 0, 0, 0)
const ev = O('house', 1000, 0, 180, { w: 416, l: 320, fl: 2, style: 'stone' }, 'Ev'), stok = O('building', 1000, 1300, 0, { b: process.env.B ?? 'burnville_7' }, 'Stok'), duvar = O('wall', 0, 0); duvar.d = { ...duvar.d, line: 'stone', h: 110, pts: [[300, -900], [900, -900]] }
const yanan = O('house', -1100, 900, 0, { w: 416, l: 320, fl: 1, style: 'village' }), varil = O('prop', 300, 500, 0, { model: 'barrel_black1' }), telsiz = O('prop', 100, 300, 180, { model: 'german_field_radio' }, 'Telsiz'), telsiz2 = O('prop', 100, 420, 180, { model: 'german_radio1' }, 'Telsiz 2')
const van = O('vehicle', -600, -500, 0, { veh: 'truck', enter: 'ride', crew: 0, driver: true }, 'Kamyon')
const al = O('use', -200, 0, 0, { mode: 'take', model: 'explosivepack_objective', acts: [say('patlayici alindi')] }, 'Patlayici'), b1 = O('use', 780, 0, 0, { mode: 'bomb', need: al.id, fuse: 3, pack: 'explosivepack', kills: [ev.id, duvar.id, varil.id], acts: [say('bomba sonrasi')] }, 'Bomba')
const u1 = O('use', 0, 0, 0, { mode: 'hold', obj: telsiz.id, hold: 1, hint: 'F: telsizi boz', acts: [say('telsiz bozuldu')] }), u2 = O('use', 0, 0, 0, { mode: 'shoot', obj: telsiz2.id, hits: 2, blow: true, r: 200, dmg: 100, acts: [say('telsiz vuruldu')] }), u3 = O('use', -300, 300, 0, { mode: 'defuse', off: true, fuse: 20, hold: 1, pack: 'mp_bomb1_defuse', acts: [say('bomba sokuldu')] })
const at = (o: Obj, d = 50) => code(`level.player setorigin ((${o.p[0] - d}, ${o.p[1]}, 8));\nlevel.player setplayerangles ((20, 0, 0));`), press = (sec: number) => code(`level.fe_press = 1;\nwait (${sec});\nlevel.fe_press = undefined;`), see = (x: number, y: number, z: number, yaw: number, pitch = 5) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.7);`)
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); e.acts = [w(3), a('god', { u: '@player', on: true }), at(al), w(.5), shot('e_al'), press(.4), w(.5),
  at(telsiz), w(.6), shot('e_telsiz1'), press(1.6), w(.5), shot('e_telsiz2'), code(`t = getentarray ("fe_shoot", "targetname");\nprintln ("FE CHK kutu ", t.size);\nfor (i = 0; i < 5; i++)\n{\n\tmagicbullet ("thompson", (40, 420, 30), (110, 420, 14));\n\twait (0.2);\n}`), w(1),
  a('toggle', { o: u3.id, on: true }), at(u3), w(1), shot('e_sok'), press(1.6), w(.5),
  at(b1), w(.6), shot('e_bomba1'), press(2.5), w(.4), shot('e_bomba2'), see(250, 0, 60, 0), w(1.3), shot('e_yik1'), shot('e_yik2'), shot('e_yik3'), w(2), shot('e_yik4'), see(300, 900, 60, 45, 0), a('collapse', { o: stok.id, how: 'fall' }, true), w(.6), shot('e_stok1'), w(3), shot('e_stok2'),
  a('collapse', { o: yanan.id, how: 'burn' }), see(-600, 500, 60, 140, 0), w(6), shot('e_yan'), code(`level.player setorigin ((-700, -640, 8));\nlevel.player setplayerangles ((0, 60, 0));`), w(1), shot('e_bin1'), code(`level.player setplayerangles ((0, 240, 0));`), w(.5), shot('e_bin1b'), code(`level.player setplayerangles ((0, 60, 0));`), w(.3), press(.3), w(1.5), shot('e_bin2'), press(.3), w(1), say('bitti'), a('win', {})]; p.events.push(e); void u1; void u2; void van
const iss = check(p, A); console.log(iss.filter(i => i.lv === 'error').map(i => i.m[0])); const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, b = writeSources(p, A, dirs, { trace: true }); console.log(b.stats, b.missing, b.heavy)
if (process.env.DRY) process.exit(); const r: any = await compileMap(p, b, dirs, 'fast', () => { }); console.log(r.errors ?? '', r.warn, r.step ?? '')
