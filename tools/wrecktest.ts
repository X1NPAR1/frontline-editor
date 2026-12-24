/** The ready scene of Dawnville: Foley and Parker talk, the Tiger pushes the wreck, seen from above. node tools/wrecktest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { check } from '../src/core/check.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import { SCENES, layScene } from '../src/core/setpieces.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Enkaz', 65); p.map = 'fe_enkaz'
p.objs.push(newObj(p, 'player', [0, -500, 0], 90)); { const { O, E, K } = layScene(p, SCENES.find(s => s.id === 'wreck')!, 0, 0, a => a); p.objs.push(...O); p.events.push(...E); p.talks.push(...K) }
// a second talk with a line of the library that has a face and a movement of its own
const f = p.objs.find(o => o.d.hero === 'foley')!, S = A.index().speech.find(s => s.who === 'foley' && s.anim && s.face)!; console.log(S); p.talks[0].lines.push({ who: f.id, sound: S.snd, text: S.text, anim: S.anim, face: S.face, look: '', pause: .3, secs: 0 })
const code = (c: string) => ({ t: 'code', a: { code: c } }), e = newEvent(p, 'start', defaults(EVENTS.start.f), 'kamera'), w = (sec: number) => ({ t: 'wait', a: { ...defaults(ACTS.wait.f), sec } }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.35);`)
e.acts = [w(2), code('maps\\_fe::a_god ("@player", 1);\nlevel.player setorigin ((0, -330, 8));\nlevel.player setplayerangles ((3, 90, 0));'), w(2), shot('w_1'), w(5), shot('w_2'), w(3), shot('w_3'), code('while (!isdefined (level.fe_v["' + p.objs.find(o => o.name === 'Tiger')!.id + '"].ent))\n\twait (0.1);\nk = spawn ("script_origin", (560, 100, 620));\nlevel.player setorigin (k.origin);\nlevel.player playerlinkto (k);\nlevel.player setplayerangles ((52, 4, 0));'), ...[5, 1.2, .7, .7, .7, .7, .7, .7, .7, .7, .7, 3].flatMap((s, i) => [w(s), shot('w_u' + i)]), code('level.player unlink();\nlevel.player setorigin ((0, -330, 8));\nlevel.player setplayerangles ((3, 90, 0));'), w(1), { t: 'sub', a: { text: 'Bu uzun bir altyazı denemesidir: oyunun kendi altyazısı satırı nerede bölüyor, üst üste kaç satır gösteriyor ve yazı tam olarak nerede duruyor, buradan görülecek. Şimdi köprüyü geçip kiliseye ilerleyin!', sec: 6 } }, w(1), shot('w_uzun'), w(8), shot('w_bos'),
  { t: 'say', a: { ...defaults(ACTS.say.f), u: f.id, text: 'Sesi olmayan replik.', sec: 3 }, bg: true }, w(1), shot('w_sessiz'), w(4), ...['thompson', 'luger', 'stielhandgranate', 'panzerfaust'].map(x => ({ t: 'give', a: { w: x } })), w(1), code('level.player setplayerangles ((60, 90, 0));\nprintln ("FE CHK yuva ", level.player getweaponslotweapon ("primary"), " ", level.player getweaponslotweapon ("primaryb"), " ", level.player getweaponslotweapon ("pistol"), " ", level.player getweaponslotweapon ("grenade"));'), w(1), shot('w_yer'), { t: 'win', a: defaults(ACTS.win.f) }] as any; p.events.push(e)
console.log(check(p, A).filter(i => i.lv !== 'info').map(i => i.m[0]))
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const x: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(x.warn ?? '')
