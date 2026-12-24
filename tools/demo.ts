/** Writes samples/demo.femap, the sample mission: only ordinary objects and events, nothing hand-made. AUTO=1 builds it with a robot player for testing.
 *  node tools/demo.ts "<game>" */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { check } from '../src/core/check.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], p = newProject('Köyü kurtar', 65); p.map = 'fe_demo'; p.author = 'Frontline Editor'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}, name = ''): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d, name); p.objs.push(o); return o }
const line = (t: string, pts: number[][], d: any = {}) => { const o = O(t, 0, 0); o.d = { ...o.d, ...d, pts }; return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number, rnd = 0) => a('wait', { sec, rnd })
let ex = 0; const E = (name: string, on: string, x: any, acts: Act[], more: any = {}) => { const e = newEvent(p, on, { ...defaults(EVENTS[on].f), ...x }, name); e.acts = acts; e.x = 60 + (ex % 4) * 380; e.y = 60 + Math.floor(ex++ / 4) * 260; Object.assign(e, more); p.events.push(e); return e }
const H = (id: string, x: number, y: number, yaw: number, d: any = {}, name = '') => { const h = PRESET_HOUSES.find(q => q.id === id)!; return O('house', x, y, yaw, { ...h.d, ...d }, name || h.l[0]) }
// ---- land: low hills round the village
{ const T = p.terrain, n = T.n, c = (n - 1) / 2; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i - c) * T.cell, y = (j - c) * T.cell, r = Math.max(Math.abs(x) / 4096, Math.abs(y) / 4096), k = Math.max(0, r - .62) / .38; T.h[j * n + i] = Math.round(k * k * 420 + (r > .45 ? Math.sin(x / 700) * Math.cos(y / 620) * 26 * Math.min(1, (r - .45) * 5) : 0)) } }
line('road', [[-3900, 0], [-2400, 0], [-1200, 40], [0, 0], [1200, 0], [2400, 30], [3800, 0]], { line: 'dirtroad', w: 240 }); line('road', [[600, -2600], [600, -1200], [600, 0], [600, 1300], [520, 2700]], { line: 'dirtroad', w: 200 })
// ---- the village
H('us_cottage', -1500, 420, 0); H('us_farm', -1450, -480, 180); H('us_village', -560, 440, 0, {}, 'Köşedeki ev'); H('us_cafe', 60, 450, 0, {}, 'Kafe'); H('us_town', 30, -460, 180); H('us_ruin1', -640, -470, 180); H('us_barn', 1250, 520, 0); const hq = H('us_mayor', 1950, -640, 180, {}, 'Karargâh'); H('us_shop', 1250, -470, 180); H('us_ruin2', 2050, 520, 0); H('us_woodbarn', 640 + 560, 1450, 90)
O('building', -2300, 760, 180, { b: 'burnville_7' }, 'Burnville evi')
for (const pts of [[[-1750, 210], [-1950, 210], [-1950, 900]], [[-1180, 190], [-860, 190]], [[-1080, -210], [-900, -210]], [[340, 190], [440, 190]], [[850, 200], [960, 200]], [[1560, 190], [1760, 190]]]) line('wall', pts, { line: 'stone' })
line('wall', [[-1250, 760], [-1250, 1150], [-300, 1150]], { line: 'fence' }); line('wall', [[2700, 260], [2700, 700]], { line: 'hedge' })
const bags = [[-700, -120, -700, 90], [300, -190, 300, -60], [300, 70, 300, 180], [1500, -150, 1500, 60], [2380, -160, 2380, 120]].map(q => line('wall', [[q[0], q[1]], [q[2], q[3]]], { line: 'sandbag' })); bags[3].d.cv = { side: 'axis' }
for (const [x, y, m] of [[-1050, 150, 'crate_misc1'], [-1010, 190, 'crate_misc2'], [420, 230, 'barrel_black1'], [455, 215, 'barrel_grey'], [1640, 130, 'crate_misc1'], [1700, 140, 'crate_misc1'], [-300, -170, 'crate_misc2']] as const) O('prop', x, y, (x * 7) % 90, { model: m })
for (const [x, y, mix, W, L] of [[-3000, 1200, 'leafy', 1500, 1500], [-3000, -1300, 'leafy', 1500, 1500], [-600, 1700, 'scrub', 1500, 900], [-600, -1500, 'meadow', 1300, 900], [2900, 1500, 'leafy', 1300, 1500], [2900, -1700, 'leafy', 1300, 1100], [1300, -1500, 'meadow', 1000, 800]] as const) O('plants', x, y, 0, { mix, w: W, l: L })
line('border', [[-3700, -1900], [3300, -1900], [3300, 1900], [-3700, 1900]], { closed: true })
O('fx', -640, -470, 0, { fx: 'fire/medfire' }); O('noise', -640, -470, 0, { sound: 'medfire', range: 1200 }); O('noise', 3000, 0, 0, { sound: 'mortar_explosion1', mode: 'random', gap: 9, range: 9000 }, 'Uzak top sesi')
// ---- men
O('player', -3300, -30, 0)
const foley = O('soldier', -3200, 90, 0, { ai: 'ally_airborne_officer_thompson', hero: 'foley', god: true, task: 'squad', uname: 'Captain Foley' }, 'Foley'), squad = O('soldier', -3350, -130, 0, { ai: 'ally_airborne_garand_82nd', count: 5, task: 'squad' }, 'Manga')
const rs = [O('spawnpt', -3500, 250, 0), O('spawnpt', -3500, -300, 0)]; O('relief', -3000, 0, 0, { from: rs.map(r => r.id), min: 4, gap: 2 }, 'Dost takviyesi')
// one point, three ways, three different things to do
const w1 = O('wp', -800, 230, 180, {}, 'Yol ayrımı'), w2 = O('wp', -1000, 120, 180, { acts: [a('stance', { u: '@self', m: 'crouch' })] }, 'Sandık arkası'), w3 = O('wp', -740, -40, 180, { acts: [a('stance', { u: '@self', m: 'crouch' }), w(4), a('nade', { u: '@self', p: '@player' })] }, 'Kum torbası'), w4 = O('wp', -960, -140, 180, { acts: [a('say', { u: '@self', text: 'Amerikalılar! Siper alın!', sec: 2 })] }, 'Duvar'); w1.d.links = [w2, w3, w4].map(q => ({ to: q.id, w: 1 }))
const g1 = O('soldier', -560, 200, 180, { count: 4, task: 'route', wp: w1.id }, 'Köy bekçileri'), g2 = O('soldier', 200, 0, 180, { count: 4, task: 'hold', radius: 500, ai: 'axis_wehrmacht_soldier_mp40' }, 'Meydan'), mg = O('mg', 2330, 0, 180, {}, 'Yol sonundaki MG42')
// ---- vehicles
const v = [[2900, 0], [1700, 0], [900, 0], [300, 0]].map(q => O('vwp', q[0], q[1], 180)); v.forEach((q, i) => { if (v[i + 1]) q.d.links = [{ to: v[i + 1].id, w: 1 }] }); v[3].d.acts = [a('unload', { v: '@self' })]; const cw = O('wp', -120, 160, 180, {}, 'Kamyondan inenler')
const truck = O('vehicle', 2900, 0, 180, { veh: 'truck', start: 'event', born: 'any', driver: true, crew: 5, route: v[0].id, crewwp: cw.id, speed: 18 }, 'Alman kamyonu')
const t = [[600, 1750], [600, 1000], [600, 420]].map(q => O('vwp', q[0], q[1], 270)); t.forEach((q, i) => { if (t[i + 1]) q.d.links = [{ to: t[i + 1].id, w: 1 }] }); const tiger = O('vehicle', 600, 1750, 270, { veh: 'tiger', start: 'event', born: 'any', route: t[0].id, fire: 'wp', mgfire: 'wp', firewp: t[2].id, speed: 8, hp: 1200 }, 'Tiger')
const zone4 = O('zone', 1500, 0, 0, { w: 900, l: 900 }, 'Panzer ateş bölgesi'), panzer = O('vehicle', 2750, 160, 180, { veh: 'panzer', fire: 'zone', mgfire: 'zone', firezone: zone4.id, hp: 1000 }, 'Panzer')
O('item', 330, 240, 0, { item: 'panzerfaust' }); O('item', 1330, 130, 0, { item: 'panzerfaust' }); O('item', -1040, 230, 0, { item: 'item_health' })
// ---- mission
const z1 = O('zone', -1300, 0, 0, { w: 500, l: 1500 }, 'Köyün girişi'), z2 = O('zone', 100, 0, 0, { w: 500, l: 1100 }, 'Meydan bölgesi'), end = O('zone', 1200, 0, 0, { w: 500, l: 500 }, 'Toplanma yeri')
const kit = O('use', 60, 350, 0, { mode: 'take', model: 'explosivepack_objective' }, 'Patlayıcı'), bomb = O('use', 1950, -410, 270, { mode: 'bomb', need: kit.id, fuse: 10, kills: [hq.id], how: 'fall', r: 500 }, 'Karargâh bombası'), radio = O('prop', 40, 520, 0, { model: 'german_field_radio' }, 'Telsiz'); O('use', 40, 520, 0, { mode: 'hold', obj: radio.id, hint: 'F: telsizi boz', acts: [a('note', { text: 'Telsiz bozuldu' })] }, 'Telsizi boz')
p.talks.push({ id: 'k1', name: 'Kapanış', lines: [{ who: foley.id, sound: '', text: 'İyi iş çıkardınız çocuklar. Köy artık bizim.', anim: '', look: '@player', pause: .3, secs: 4 }, { who: foley.id, sound: '', text: 'Yaralılara bakın, silahlarınızı doldurun.', anim: '', look: '', pause: .3, secs: 4 }] })
E('Başlangıç', 'start', {}, [a('black', { on: true, sec: 0 }), w(1), a('title', { text: 'Normandiya, 7 Haziran 1944', sec: 4 }), a('black', { on: false, sec: 2 }), a('say', { u: foley.id, text: 'Köydeki Alman karargâhını yok edeceğiz. Beni izleyin!', sec: 4 }), a('obj', { n: 1, text: 'Köye gir', p: z1.id })])
E('Köye girildi', 'enter', { u: '@player', z: z1.id }, [a('objdone', { n: 1 }), a('obj', { n: 2, text: 'Kafedeki patlayıcıyı al', p: kit.id }), a('save'), w(10), a('spawn', { u: truck.id }), a('sub', { text: 'Yoldan bir kamyon geliyor!', sec: 3 })])
E('Meydana varıldı', 'enter', { u: '@player', z: z2.id }, [a('spawn', { u: tiger.id }), a('say', { u: foley.id, text: 'Tiger! Panzerfaust bulun!', sec: 3 }), a('obj', { n: 3, text: 'Tiger tankını yok et', p: tiger.id })])
E('Tiger yok edildi', 'dead', { u: tiger.id }, [a('objdone', { n: 3 }), a('save')])
E('Patlayıcı alındı', 'used', { o: kit.id }, [a('objdone', { n: 2 }), a('obj', { n: 4, text: 'Karargâhı havaya uçur', p: bomb.id })])
const down = E('Karargâh yıkıldı', 'blown', { o: bomb.id }, [a('objdone', { n: 4 }), a('kill', { u: panzer.id }), w(2), a('obj', { n: 5, text: 'Toplanma yerine dön', p: end.id })])
E('Görev bitti', 'enter', { u: '@player', z: end.id }, [a('objdone', { n: 5 }), a('talk', { t: 'k1' }), a('black', { on: true, sec: 2 }), w(1), a('win', {})], { conds: [{ t: 'done', a: { e: down.id } }] })
void mg; void g1; void g2; void squad
fs.writeFileSync(path.join(R, 'samples/demo.femap'), JSON.stringify(p))
if (!game) process.exit()
if (process.env.AUTO) { // robot player for the test only
  const at = (x: number, y: number, yaw = 0, pitch = 8) => a('code', { code: `level.player setorigin ((${x}, ${y}, 20));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));` }), shot = (n: string) => a('code', { code: `println ("FE SHOT ${n}");\nwait (0.7);` }), press = (s: number) => a('code', { code: `level.fe_press = 1;\nwait (${s});\nlevel.fe_press = undefined;` })
  E('Robot', 'time', { sec: 9 }, [a('god', { u: '@player', on: true }), shot('d_1bas'), at(-1500, 60), w(3), shot('d_2giris'), w(5), shot('d_3catisma'), at(-1000, 60), w(8), shot('d_4kamyon'), w(5), shot('d_5inen'), at(100, 200, 80), w(2), shot('d_6kafe'), at(60, 300, 90, 40), press(.5), w(4), at(330, 250, 60, 0), w(12), shot('d_7tiger'), w(6), shot('d_8ates'), a('kill', { u: tiger.id }), w(1), shot('d_9tigeroldu'), at(1500, -200, 0, 0), w(6), shot('d_10panzer'), at(1950, -340, 270, 20), w(1), shot('d_11bomba'), press(2.6), at(1500, -200, 330, 0), w(10.6), shot('d_12yik'), w(3), shot('d_13enkaz'), at(1200, 0, 180, 0), w(3), shot('d_14son')])
}
const A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, b = writeSources(p, A, dirs, { trace: !!process.env.AUTO }); for (const i of check(p, A, b)) console.log(i.lv, i.m[0]); console.log(b.stats, b.missing, b.heavy)
if (process.env.DRY) process.exit(); const r: any = await compileMap(p, b, dirs, process.env.FULL ? 'full' : 'fast', () => { }); console.log(r.errors ?? '', r.step ?? '')
