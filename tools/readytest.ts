/** Ready scenes in the game: each is laid as a scene, started by the clock and followed by a scene that says it is over.
 *  node tools/readytest.ts <game> <map> <id[+timed]:seconds,...>   an automatic player stands by; living enemies of the scene are killed one by one */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { check } from '../src/core/check.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { afterScene, newScene, putScene, setWhen } from '../src/core/quick.ts'
import { addReady } from '../src/core/ready.ts'
import { defaults } from '../src/core/schema.ts'
import { SCENES } from '../src/core/setpieces.ts'
import type { Act } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), [game, map, plan] = process.argv.slice(2), A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), L = plan.split(','), wide = L.length > 1 || /chase|escape/.test(plan)
let p = newProject(map, wide ? 129 : 65); p.map = map; const H = (p.terrain.n - 1) * p.terrain.cell / 2, pl = newObj(p, 'player', [0, 0, 0], 0, {}); p.objs.push(pl)
const a = (t: string, x: any = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x } }), code = (c: string) => a('code', { code: c }), w = (sec: number) => a('wait', { sec, rnd: 0 }), e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); e.acts = [a('god', { u: '@player', on: true })]
let at = 4
for (const [i, s] of L.entries()) {
  const [k, sec] = s.split(':'), [id, timed] = k.split('+'), S = SCENES.find(q => q.id === id)!, n = L.length, c = Math.ceil(Math.sqrt(n)), step = 2 * H / c, x = n === 1 ? 0 : -H + step * (i % c + .5), y = n === 1 ? 0 : -H + step * (Math.floor(i / c) + .5), r = addReady(p, S, [x, y, 0], q => q); p = r.p
  const sc = p.scenes!.find(q => q.id === r.id)!, st = sc.steps[0]; if (timed) for (const q of st.a.acts) if (q.t === 'vwaves') Object.assign(q.a, { hold: false, gap: Number(timed) })
  // the place where the player waits, before the start area goes
  const z = p.objs.find(o => o.id === sc.when.a.z), px = z ? z.p[0] : x - 250, py = z ? z.p[1] : y - 250; p = setWhen(p, r.id, { t: 'time', a: { sec: at } }); const f = newScene(p, 'son ' + id); p = putScene(p, { ...f, when: afterScene(r.id), steps: [{ t: 'text', a: { text: 'BITTI ' + id } }] }); const own = p.events.find(q => q.scene === f.id)!; void own
  const over = newEvent(p, 'signal', { name: afterScene(r.id).a.name }); over.acts = [code(`println ("FE OVER ${id} ", gettime());`)]; p.events.push(over)
  const O = p.objs.filter(o => st.a.objs.includes(o.id)), mine = new Set([...st.a.acts, ...p.events.filter(q => st.a.evs.includes(q.id)).flatMap(q => q.acts)].filter(q => q.t === 'ride').map(q => q.a.v)) /* the player sits in it */, foes = O.filter(o => o.t === 'vehicle' && !mine.has(o.id) || o.t === 'soldier' && String(o.d.ai).startsWith('axis')), kids = p.events.filter(q => st.a.evs.includes(q.id)), used = kids.filter(q => ['used', 'blown', 'enterveh'].includes(q.on.t))
  e.acts.push(code(`println ("FE STAGE ${i} ${id} ", gettime());\nlevel.player setorigin (maps\\_fe::floor_at ((${px}, ${py}, 100)) + (0, 0, 8));\nlevel.player setplayerangles ((0, ${Math.round(Math.atan2(y - py, x - px) * 180 / Math.PI) || 0}, 0));`), w(1.5)); const T = +sec
  for (let t = 1.5; t < T; t += 3) {
    e.acts.push(w(1.5), code(`println ("FE SHOT ${map}_${i}_${Math.round(t)}");`), w(1.5))
    if (t > T * .4 && used.length) e.acts.push(code(used.map(q => `maps\\_fe::pulse ("${q.on.t}${q.on.a.o ?? q.on.a.v}");`).join('\n')))
    if (t > T * .3 && foes.length) e.acts.push(code(`l = [];\n${foes.map(o => `l[l.size] = "${o.id}";`).join('\n')}\nfor (i = 0; i < l.size; i++)\n{\n\tq = level maps\\_fe::ents (l[i]);\n\tif (!q.size)\n\t\tcontinue;\n\tprintln ("FE KILL ", l[i], " of ", q.size, " ", gettime());\n\tif (isdefined (q[0].fe_v))\n\t\tq[0] notify ("death", level.player);\n\telse\n\t\tfor (k = 0; k < q.size; k++)\n\t\t\tq[k] dodamage (q[k].health + 200, level.player.origin);\n\t${foes.some(o => o.t === 'vehicle') ? 'break;' : ''}\n}`))
  }
  at += T
}
e.acts.push(w(2), code('println ("FE WIN");')); p.events.push(e); const pr = p.objs.find(o => o.t === 'player')!; pr.p = [-H + 100, -H + 100, 0]
for (const q of check(p, A)) if (q.lv === 'error') console.log('HATA', q.m[0])
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing, 'sure', at); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.warn ?? '', r.errors ?? '')
