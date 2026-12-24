/** Test maps of the ready scenes, exactly as the editor lays them. node tools/scenes.ts <game> <scene id> ... -> maps fe_s_<id> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS } from '../src/core/blocks.ts'
import { check } from '../src/core/check.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { SCENES, layScene } from '../src/core/setpieces.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), [game, ...ids] = process.argv.slice(2), A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8')))
for (const id of ids) {
  const S = SCENES.find(s => s.id === id)!, wide = /chase|escape/.test(id), p = newProject(S.l[0], wide ? 129 : 65); p.map = 'fe_s_' + id; p.objs.push(newObj(p, 'player', [0, -900, 0], 90, {}))
  const { O, E, K } = layScene(p, S, 0, 0, a => a); p.objs.push(...O); p.events.push(...E); p.talks.push(...K)
  const a = (t: string, x: any = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x } }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${id}_${n}");\nwait (0.35);`)
  const by = (t: string, i = 0) => O.filter(o => o.t === t)[i], to = (o: any, dx = 0, dy = 0, dz = 4) => code(`level.player setorigin (maps\\_fe::floor_at ((${o.p[0] + dx}, ${o.p[1] + dy}, 100)) + (0, 0, ${dz}));`), look = (o: any, dz = 40) => code(`level.player setplayerangles (vectortoangles ((${o.p[0]}, ${o.p[1]}, ${dz}) - level.player.origin - (0, 0, 60)));`), press = (o: any) => [to(o, 0, -30), look(o, 20), code('println ("FE TUS");')]
  const kill = (v: any, n: number) => code(`v = level.fe_v["${v.id}"];\nif (isdefined (v) && isdefined (v.ent) && !v.lost)\n{\n\tg = v.ent.fe_crew[${n}];\n\tif (isalive (g))\n\t\tg dodamage (g.health + 100, g.origin);\n}`)
  const P: Record<string, () => Act[]> = {
    chase2: () => { const v = by('vehicle', 1), k = by('vehicle', 2); return [w(3), code('level.player setplayerangles ((5, 180, 0));'), w(6), shot('1'), w(1.5), shot('2'), kill(v, 0), w(.8), shot('3'), w(7), shot('4'), kill(k, 0), w(.9), shot('5'), w(2), shot('6')] },
    crash: () => [w(3), to(by('zone')), w(.3), to(by('vwp', 1), 0, -700), code('level.player setplayerangles ((3, 90, 0));'), ...[1, 2, 3, 4, 5, 6].flatMap(k => [w(.9), code(`v = level.fe_v["${by('vehicle').id}"];\nif (isdefined (v.ent))\n\tlevel.player setplayerangles (vectortoangles (v.ent.origin - level.player.origin));`), shot(String(k))])],
    escape: () => [w(3), to(by('vehicle'), 0, -100), w(4), shot('1'), w(5), shot('2'), w(2.5), shot('3'), w(3), shot('4'), w(9), shot('5')],
    breach: () => [w(2), to(by('zone')), look(by('house')), w(2.6), shot('1'), w(1.2), shot('2'), w(3), shot('3'), w(4), shot('4')],
    flak: () => [w(3), to(by('flak'), -420, -420), look(by('flak'), 60), w(1), shot('1'), code(`l = getaiarray ("axis");\nfor (i = 0; i < l.size; i++)\n\tl[i] dodamage (l[i].health + 100, l[i].origin);\nlevel.player setorigin (level.fe_org["${by('flak').id}"] + (-150, 85, 6));\nlevel.player setplayerangles ((20, 320, 0));\nprintln ("FE TUS");`), w(6), shot('2'), to(by('flak'), -520, -520), look(by('flak'), 60), w(8), shot('3')],
    radio: () => [w(3), ...press(by('use')), shot('1'), w(6), shot('2'), w(6), shot('3')],
    house: () => [w(3), ...press(by('use', 0)), shot('1'), w(6), to(by('use', 1), 0, -30), look(by('use', 1), 20), w(8), shot('2'), to(by('house'), -700, -700), look(by('house'), 100), w(8), shot('3'), w(3), shot('4')]
  }
  const e = newEvent(p, 'start', {}, 'dene'); e.acts = [a('god', { u: '@player', on: true }), ...(P[id]?.() ?? [w(10), shot('1')]), code('println ("FE CHK bitti");'), a('win')]; p.events.push(e)
  const iss = check(p, A).filter(i => i.lv === 'error').map(i => i.m[0]), d = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, b = writeSources(p, A, d, { trace: true }); console.log(id, b.stats, b.missing, iss); if (process.env.DRY) continue; const r = await compileMap(p, b, d, 'fast', () => { }); console.log(r.warn)
}
