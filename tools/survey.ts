/** What the original missions of your own game use, and what of it the editor has.
 *  node tools/survey.ts <game folder> <folder for the tables>   (the tables are made from the game, so they do not belong here) */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { BASEMAPS, importWhole } from '../src/core/base.ts'
import { ACTS, CONDS, EVENTS } from '../src/core/blocks.ts'
import { otherKeys } from '../src/core/entset.ts'
import { readGsc, walk, type Call } from '../src/core/gscread.ts'
import { viewOf, type Step } from '../src/core/gscview.ts'

const [game, out] = process.argv.slice(2), root = path.join(import.meta.dirname, '..')
if (!game || !out) throw Error('node tools/survey.ts <game folder> <folder for the tables>')
if (!path.relative(root, path.resolve(out)).startsWith('..')) throw Error('The tables have to lie outside of the repository')
const A = new Game(game, JSON.parse(fs.readFileSync(path.join(root, 'catalog/buildings.json'), 'utf8')))
const ours = ['game/_fe.gsc', 'src/core/compile.ts', 'src/core/blocks.ts', 'src/core/fine.ts', 'src/core/pipeline.ts'].map(f => fs.readFileSync(path.join(root, f), 'latin1')).join('\n').toLowerCase(), words = new Set(ours.match(/[a-z_]\w*/g))
const low = (s: string) => s.toLowerCase(), all = A.fs.list('maps/', '.gsc').map(low), sum: Record<string, any> = {}
type Row = { n: number; m: Set<string>; x: string }
const T = { fn: new Map<string, Row>(), mod: new Map<string, Row>(), sig: new Map<string, Row>(), field: new Map<string, Row>(), raw: new Map<string, Row>(), key: new Map<string, Row>() }
const put = (t: Map<string, Row>, k: string, m: string, x = '', n = 1) => { const r = t.get(k) ?? { n: 0, m: new Set(), x }; r.n += n; r.m.add(m); t.set(k, r) }
const defs = new Set<string>(), text = new Map<string, string>(), known = new Set(BASEMAPS.map(b => b.m))
for (const f of all) { const s = A.fs.text(f) ?? ''; text.set(f, s); for (const q of readGsc(s).fns) defs.add(low(q.name)) }
const own = (m: string) => all.filter(f => f === `maps/${m}.gsc` || f.startsWith(`maps/${m}_`) && ![...known].some(k => k !== m && k.startsWith(m) && f.startsWith(`maps/${k}`)))
for (const { m } of BASEMAPS) {
  const files = own(m).map(f => ({ f, text: text.get(f)! })), called = new Set<string>(); let steps = 0, raw = 0
  for (const { text: s } of files) {
    for (const f of readGsc(s).fns) called.add(low(f.name))
    const c = s.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '')
    for (const q of c.matchAll(/(?:maps\\)?(\w+)::(\w+)\s*\(/g)) if (q[1].startsWith('_')) put(T.mod, low(q[1] + '::' + q[2]), m)
    for (const q of c.matchAll(/(?<![\w:\\])([a-z_]\w*)\s*\(/gi)) if (!defs.has(low(q[1])) && !/^(if|while|for|switch|return|wait|thread|else|case)$/i.test(q[1])) put(T.fn, low(q[1]), m)
    for (const q of c.matchAll(/(\S+)\s+waittill(?:match)?\s*\(\s*"([^"]+)"/gi)) put(T.sig, low(q[2]), m, q[1])
    for (const q of c.matchAll(/\.([a-z_]\w*)\s*=(?!=)/gi)) put(T.field, low(q[1]), m)
  }
  const count = (l: Step[]) => { for (const s of l) { steps++; if (s.raw) { raw++; put(T.raw, low(s.fn ?? s.l[1].slice(0, 60)), m) } if (s.kids) count(s.kids); if (s.other) count(s.other) } }
  for (const c of viewOf(files).cards) count(c.steps)
  let keys = 0, plain = 0; const P = importWhole(A as any, m)
  for (const o of P.objs) { const k = o.d.keys0 as Record<string, string>; if (!k) continue; const r = otherKeys(k); keys += Object.keys(k).length; plain += r.length; for (const x of r) put(T.key, `${x} @${k.classname.replace(/^(actor|weapon|item)_.*/, '$1')}`, m) }
  sum[m] = { files: files.length, steps, raw, objects: P.objs.length, keys, plain }
}
fs.mkdirSync(out, { recursive: true })
const table = (t: Map<string, Row>, has: (k: string) => boolean, only = false) => [...t].sort((a, b) => b[1].m.size - a[1].m.size || b[1].n - a[1].n).filter(e => !only || !has(e[0])).map(([k, r]) => `| ${k} | ${r.n} | ${r.m.size} | ${has(k) ? 'x' : ''} | ${[...r.m].slice(0, 6).join(' ')} |`).join('\n'), head = '| | uses | missions | ours | where |\n|---|---|---|---|---|\n'
const word = (k: string) => words.has(k.split('::').at(-1)!), miss = (t: Map<string, Row>) => [...t.keys()].filter(k => !word(k)).length
const total = (k: string) => Object.values(sum).reduce((a: number, r: any) => a + r[k], 0)
const md = [`# Survey\n\nEvents ${Object.keys(EVENTS).length}, conditions ${Object.keys(CONDS).length}, actions ${Object.keys(ACTS).length}\n`, `Steps in plain words: ${total('steps') - total('raw')} of ${total('steps')}. Settings asked as questions: ${total('keys') - total('plain')} of ${total('keys')}.\n`,
  '| mission | files | steps | special code | objects | settings | raw settings |\n|---|---|---|---|---|---|---|\n' + Object.entries(sum).map(([m, r]) => `| ${m} | ${r.files} | ${r.steps} | ${r.raw} | ${r.objects} | ${r.keys} | ${r.plain} |`).join('\n'),
  ...([['Functions of the engine', T.fn], ['Shared scripts', T.mod], ['Signals waited for', T.sig], ['Fields that are set', T.field]] as const).map(([h, t]) => `\n## ${h}: ${t.size}, without ours ${miss(t)}\n\n${head}${table(t, word)}`), `\n## Special code in the steps\n\n${head}${table(T.raw, () => false)}`, `\n## Settings without a question\n\n${head}${table(T.key, () => false)}`].join('\n')
fs.writeFileSync(path.join(out, 'survey.md'), md); fs.writeFileSync(path.join(out, 'survey.json'), JSON.stringify(sum, null, 1))
console.log(md.split('\n## ')[0], '\n', [...md.matchAll(/^## .*/gm)].map(m => m[0]).join('\n '))
