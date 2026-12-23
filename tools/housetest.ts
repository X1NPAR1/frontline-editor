/** Development tool: puts the generated buildings on one map, builds it and checks every brush. node tools/housetest.ts <game> [us|uk|ru] */
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { buildHouse } from '../src/core/house.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
const [game, side = 'us'] = process.argv.slice(2), A = new Game(game), root = path.join(import.meta.dirname, '..'), d = { game, tools: path.join(game, 'Tools/bin'), runtime: path.join(root, 'game/_fe.gsc') }
const p = newProject('Bina testi ' + side, 65); p.map = 'fe_bina_' + side; const L = PRESET_HOUSES.filter(h => h.side === side); console.log(side, L.length)
let bad = 0; for (const h of L) { const o = newObj(structuredClone(p), 'house', [0, 0, 0], 0, h.d), b = buildHouse(o); const all = [...b.prims, ...b.doors.flatMap(q => q.prims)]; all.forEach((q, i) => { const v = q.verts(); if (v.length < 4 || q.faces.length < 4) { bad++; if (bad < 12) console.log('BAD', h.id, i, v.length, q.faces[0].sh) } }); if (process.env.LIST) console.log(h.id, 'brush', b.prims.length, 'doors', b.doors.length, 'props', b.props.length, 'nodes', b.nodes.length) }
console.log('bad brushes', bad); if (process.env.DRY) process.exit()
const W = 5; L.forEach((h, i) => { const x = (i % W - 2) * 1400, y = (Math.floor(i / W) - 1.5) * 1500; p.objs.push(newObj(p, 'house', [x, y, 0], 0, h.d, h.id), newObj(p, 'point', [x, y - 700, 0], 90, {}, 'cam_' + h.id)) })
p.objs.push(newObj(p, 'player', [0, -3400, 0], 90, {})); const e = newEvent(p, 'time', { sec: 400 }); e.acts.push({ t: 'win', a: {} }); p.events.push(e)
const b = writeSources(p, A, d, { trace: true }); console.log('nodes', b.stats.nodes, 'brush', b.stats.brushes, 'missing', b.missing.join(', ') || '-'); const r: any = await compileMap(p, b, d, process.env.FULL ? 'full' : 'fast', () => { }); console.log(r.ok, r.step ?? '', (r.errors ?? []).slice(0, 5).join(' | '), 'warn', r.warn?.length, r.warn?.slice(0, 5).join(' | '))
