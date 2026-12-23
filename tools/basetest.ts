/** Development tool: opens original maps as projects and builds them.
 *  node tools/basetest.ts <game folder> [map ...]    -> maps fe_o_<map>; with ADD=1 a house, a wall and a road are added near the player */
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { BASEMAPS, importBase } from '../src/core/base.ts'
import { newEvent, newObj } from '../src/core/defaults.ts'
import { compileBase, writeSources } from '../src/core/pipeline.ts'
const [game, ...only] = process.argv.slice(2), A = new Game(game), root = path.join(import.meta.dirname, '..'), d = { game, tools: path.join(game, 'Tools/bin'), runtime: path.join(root, 'game/_fe.gsc') }
for (const { m } of BASEMAPS) {
  if (only.length && !only.includes(m)) continue
  const t = Date.now(), p = importBase(A, m, { men: false }), n = p.objs.length, s = p.objs.find(o => o.t === 'player')!, F = A.base(m)!.floor, c = Math.cos(s.yaw * Math.PI / 180), q = Math.sin(s.yaw * Math.PI / 180), at = (f: number, l: number): [number, number, number] => { const x = s.p[0] + c * f - q * l, y = s.p[1] + q * f + c * l; return [x, y, F.at(x, y, s.p[2] + 200) ?? s.p[2]] }; p.map = 'fe_o_' + m
  if (process.env.ADD) { p.objs.push(newObj(p, 'house', at(420, 330), s.yaw, {}), newObj(p, 'soldier', at(300, 0), s.yaw + 180, { ai: 'ally_airborne_garand_82nd', count: 3, task: 'squad' }), newObj(p, 'wall', at(160, -120), s.yaw, { line: 'stone', pts: [[0, 0], [300, 0]] })); const w = newObj(p, 'wp', at(500, 60), 0, {}); p.objs.push(w) }
  const e = newEvent(p, 'time', { sec: 6 }); e.acts.push({ t: 'win', a: {} }); p.events.push(e)
  try { const b = writeSources(p, A, d, { trace: true }), r = await compileBase(p, b, A, d, 'fast', () => { }); console.log(m, 'objects', n, 'nodes', b.keep!.filter(k => /^node_/.test(k.classname)).length + b.stats.nodes, 'covers', b.stats.covers, 'missing', b.missing.join(', ') || '-', 'warn', r.warn.length, Math.round((Date.now() - t) / 100) / 10 + ' s') } catch (x) { console.log(m, 'FAILED', x) }
}
