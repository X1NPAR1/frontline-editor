/** Original missions told as cards. Without PLAY: every mission is opened, an untouched one must keep the script of the game except for our own line, and a change made through a card must stand at that one place.
 *  node tools/storytest.ts <game> [mission ...]      PLAY=1 writes one mission with a changed text, subtitle, wait and an own event, ready to be started */
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { BASEMAPS, importWhole } from '../src/core/base.ts'
import { newEvent } from '../src/core/defaults.ts'
import { change, insert, outline, toggle, viewOf } from '../src/core/gscview.ts'
import type { Step } from '../src/core/gscview.ts'
import { readGsc } from '../src/core/gscread.ts'
import { compileBase, writeSources } from '../src/core/pipeline.ts'
import { build } from '../src/core/compile.ts'
import { gameTexts } from '../src/core/strings.ts'
const [game, ...only] = process.argv.slice(2), A = new Game(game), root = path.join(import.meta.dirname, '..'), d = { game, tools: path.join(game, 'Tools/bin'), runtime: path.join(root, 'game/_fe.gsc') }, T = gameTexts(A.fs).all, names = A.fs.list('maps/', '.gsc'), sub = new Map(A.index().sounds.map(s => [s.name.toLowerCase(), s.sub.toUpperCase()]))
const flat = (L: Step[]): Step[] => L.flatMap(s => [s, ...flat(s.kids ?? []), ...flat(s.other ?? [])]), text = (n: string) => A.fs.text(n)!.replace(/\r\n/g, '\n'); let bad = 0
for (const { m } of BASEMAPS) {
  if (only.length && !only.includes(m)) continue
  const p = importWhole(A, m), F = names.filter(n => n === `maps/${m}.gsc` || n.startsWith(`maps/${m}_`)).map(f => ({ f, text: text(f) })), v = viewOf(F), S = v.cards.flatMap(c => flat(c.steps).map(s => ({ c, s }))), own = `maps/${m}.gsc`, faults: string[] = []
  // untouched: our one line, nothing else
  const b = build(p, A as any), was = text(own), now = (b.gscs?.[own] ?? '').replace(/\r\n/g, '\n').replace("\n\tmaps\\fe_extra::pre ();\n", ""); if (now !== was) faults.push('untouched script differs'); if (Object.keys(b.gscs ?? {}).length !== 1) faults.push('more scripts than one')
  // every value of every card can be written and read again; switching off and on leaves no trace
  let n = 0; for (const { c, s } of S) { const t = F.find(q => q.f === c.f)!.text; for (const e of s.edits) { const w = change(t, e, e.f === 'num' ? '7' : 'fe_deneme'); if (w.length - t.length !== (e.f === 'num' ? 1 : 11 + +(t[e.a] === '&')) - (e.b - e.a)) faults.push(`${c.f}:${s.n} value`); n++ } if (s.cut && !s.off) { const off = toggle(t, s); if (!off.includes('/*fe*/')) faults.push(`${c.f}:${s.n} off`); n++ } }
  const pick = S.filter(q => q.s.cut).filter((_, i, a) => i % Math.max(1, Math.floor(a.length / 25)) === 0); for (const { c, s } of pick) { const t = F.find(q => q.f === c.f)!.text, off = toggle(t, s), more = insert(t, s, 'wait (2);'); for (const q of [off, more]) if (readGsc(q).bad.length > readGsc(t).bad.length) faults.push(`${c.f}:${s.n} breaks the script`); const back = viewOf([{ f: c.f, text: off }]).cards.flatMap(z => flat(z.steps)).find(z => z.off && z.a === s.a); if (!back || toggle(off, back) !== t) faults.push(`${c.f}:${s.n} does not come back`) }
  bad += faults.length; console.log(m.padEnd(16), 'parts', String(outline(v).length).padStart(3), 'zones', v.cards.filter(c => c.when.k === 'zone').length, 'signals', v.signals.length, 'speech', v.says.length, 'objectives', v.goals.length, 'music', v.music.length, 'plain', Math.round(100 * v.count.plain / v.count.steps) + '%', 'values', n, faults.length ? 'FAULT ' + faults.slice(0, 4).join('; ') : 'ok')
  if (!process.env.PLAY) continue
  const say = v.says.find(s => T[sub.get(s.sound.toLowerCase()) ?? '']), goal = v.goals.find(g => T[g.ref.toUpperCase()]); p.strs = {}; if (say) p.strs[sub.get(say.sound.toLowerCase())!] = 'FE degisen altyazi'; if (goal) p.strs[goal.ref.toUpperCase()] = 'FE degisen gorev yazisi'
  const main = v.cards.find(c => c.when.k === 'start' && c.f === own)!, last = main.steps.filter(s => s.cut).at(-1)!; p.gsc = { [own]: insert(was, last, 'level notify ("fe_kart");').replace(/^main\s*\(\s*\)\s*\{/m, q => goal ? `${q}\n\tprecachestring (&"${goal.ref}");` : q) }
  const k = newEvent(p, 'onote', { name: 'fe_kart' }); k.acts.push({ t: 'code', a: { code: 'println ("FE CHK kart olayi");' } }); const e = newEvent(p, 'time', { sec: 12 }); e.acts.push({ t: 'hint', a: { text: 'FE ortada yazi' } }, { t: 'note', a: { text: 'FE kosede yazi' } }, { t: 'code', a: { code: `${goal ? `h = newhudelem ();\nh.x = 320;\nh.y = 170;\nh.alignx = "center";\nh settext (&"${goal.ref}");\n` : ''}${say ? `o = spawn ("script_origin", level.player.origin + (0, 0, 60));\no playsound ("${say.sound}");\n` : ''}println ("FE CHK gosterildi");\nwait (1);\nprintln ("FE SHOT yazi");\nwait (1.5);\nprintln ("FE SHOT yazi2");` } }, { t: 'wait', a: { sec: 5, rnd: 0 } }, { t: 'sub', a: { text: 'FE kendi altyazimiz', sec: 4 } }, { t: 'code', a: { code: 'println ("FE SHOT yazi3");\nwait (0.5);\nprintln ("FE WIN");' } }); p.events.push(k, e)
  const w = writeSources(p, A, d, { trace: true }); await compileBase(p, w, A, d, 'fast', () => { }); console.log('written', say?.sound, goal?.ref, w.missing)
}
console.log(bad ? `${bad} FAULTS` : 'all fine'); process.exit(bad ? 1 : 0)
