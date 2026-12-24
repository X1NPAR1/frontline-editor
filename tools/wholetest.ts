/** Development tool: opens original missions with their own scripts and builds them into fe_<map>.
 *  node tools/wholetest.ts <game folder> [map ...]    ADD=1 puts a house, men and events of ours on top */
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { BASEMAPS, importWhole } from '../src/core/base.ts'
import { newEvent, newObj } from '../src/core/defaults.ts'
import { compileBase, writeSources } from '../src/core/pipeline.ts'
const [game, ...only] = process.argv.slice(2), A = new Game(game), root = path.join(import.meta.dirname, '..'), d = { game, tools: path.join(game, 'Tools/bin'), runtime: path.join(root, 'game/_fe.gsc') }
for (const { m } of BASEMAPS) {
  if (only.length && !only.includes(m)) continue
  const p = importWhole(A, m), n = p.objs.length, s = p.objs.find(o => o.d.keys0.classname === 'info_player_start')
  if (!s) { console.log(m, 'NO PLAYER'); continue }
  const c = Math.cos(s.yaw * Math.PI / 180), q = Math.sin(s.yaw * Math.PI / 180), at = (f: number, l: number): [number, number, number] => [s.p[0] + c * f - q * l, s.p[1] + q * f + c * l, s.p[2]]
  const e = newEvent(p, 'time', { sec: 5 }); e.acts.push({ t: 'title', a: { text: 'Frontline Editor' } }, { t: 'onotify', a: { name: 'fe hello' } }); const k = newEvent(p, 'onote', { name: 'fe hello' }); k.acts.push({ t: 'signal', a: { name: 'ok' } }); p.events.push(e, k)
  if (process.env.ADD) p.objs.push(newObj(p, 'wall', at(200, -120), s.yaw, { line: 'stone', pts: [[0, 0], [300, 0]] }), newObj(p, 'soldier', at(200, 60), s.yaw + 180, { ai: 'ally_airborne_garand_82nd', count: 2, task: 'squad' }))
  if (process.env.WATER) { // a stream laid on the ground of the mission, before the player
    p.objs.push(newObj(p, 'river', at(0, 0), s.yaw, { pts: [[160, -260], [330, 0], [260, 280]], w: 180 })); const w = newEvent(p, 'time', { sec: 6 }); w.acts.push({ t: 'code', a: { code: 'println ("FE SHOT su");' } }); p.events.push(w)
  }
  if (process.env.ADD) { // reach into the original: its triggers, spawners, notifies and flags
    const near = (f: (k: any) => boolean) => p.objs.filter(o => o.t === 'ent' && f(o.d.keys0)).sort((a, b) => Math.hypot(a.p[0] - s.p[0], a.p[1] - s.p[1]) - Math.hypot(b.p[0] - s.p[0], b.p[1] - s.p[1]))[0]
    const tr = near(k => k.classname === 'trigger_multiple' && !k.targetname) ?? near(k => /^trigger_(multiple|once)/.test(k.classname)), sp = near(k => k.classname.startsWith('actor_') && (Number(k.spawnflags) & 1) === 1)
    if (tr) { const a = newEvent(p, 'otrig', { o: tr.id }); a.acts.push({ t: 'signal', a: { name: 'trig' } }); const b = newEvent(p, 'time', { sec: 8 }); b.acts.push({ t: 'otrigger', a: { o: tr.id, on: true } }); p.events.push(a, b) }
    const f = newEvent(p, 'time', { sec: 9 }); f.acts.push({ t: 'oflag', a: { name: 'fe_flag', on: true } }); if (sp) f.acts.push({ t: 'ospawn', a: { o: sp.id } }); p.events.push(f)
  }
  try { const b = writeSources(p, A, d, { trace: true }); await compileBase(p, b, A, d, 'fast', () => { }); console.log(m, 'objects', n, 'own nodes', b.stats.nodes, 'missing', b.missing.join(', ') || '-') } catch (x: any) { console.log(m, 'FAILED', x.step ?? '', String(x.message).slice(0, 300)) }
}
