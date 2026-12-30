/** Models from outside: a package or a folder of the user's own files. Each chosen model is packed with its mesh, pictures and materials
 *  under names of its own, so it never stands in the way of a file of the game. Node only. */
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { skinModel } from './compile.ts'
import { latin1 } from './bin.ts'
import { Vfs, zip } from './vfs.ts'
import { parseXModel } from './xmodel.ts'
export interface Offer { n: string; /** the game has it already */ stock: boolean; /** its shape stops people and bullets */ coll: boolean; /** pictures that were not found */ lost: string[]; /** cannot be used */ bad?: 'game' | 'mesh' }
export interface Src { read(n: string): Uint8Array | null; list(pre: string, suf?: string): string[]; close(): void }
export const OWNMODEL = /own_[0-9a-f]{6}_[a-z0-9_]+/g
export const isOwn = (n: string) => /^own_[0-9a-f]{6}_/.test(n)
/** its name without the letters in front */
export const ownName = (n: string) => n.replace(/^own_[0-9a-f]{6}_/, '')
const EXT = ['.dds', '.tga', '.jpg'], bare = (n: string) => n.toLowerCase().replaceAll('\\', '/').replace(/\.(dds|tga|jpg)$/, '')
/** opens a package, or a folder with loose files, packages or both. The folder of the models itself may be chosen too */
export function openSrc(at: string): Src {
  if (!fs.statSync(at).isDirectory()) { const v = Vfs.of(at); return { read: n => v.read(n), list: (a, b) => v.list(a, b), close: () => v.close() } }
  const has = (d: string) => fs.existsSync(path.join(d, 'xmodel')), root = has(at) ? at : has(path.dirname(at)) ? path.dirname(at) : has(path.join(at, 'Main')) ? path.join(at, 'Main') : at
  const paks: Vfs[] = []; for (const f of fs.readdirSync(root).filter(f => /\.pk3$/i.test(f) && !/^(localized_[a-z]+_)?pak[0-9a-z]\.pk3$/i.test(f)).sort().reverse()) try { paks.push(Vfs.of(path.join(root, f))) } catch { /* not a package */ }
  const loose = new Map<string, string>(), walk = (d: string, pre: string) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) walk(path.join(d, e.name), pre + e.name.toLowerCase() + '/'); else loose.set(pre + e.name.toLowerCase(), path.join(d, e.name)) }
  for (const d of ['xmodel', 'xmodelsurfs', 'xmodelparts', 'skins', 'textures', 'scripts']) if (fs.existsSync(path.join(root, d))) walk(path.join(root, d), d + '/')
  return { read: n => { const f = loose.get(n.toLowerCase()); if (f) return fs.readFileSync(f); for (const p of paks) { const b = p.read(n); if (b) return b } return null }, list: (a, b = '') => [...new Set([...[...loose.keys()].filter(k => k.startsWith(a) && k.endsWith(b)), ...paks.flatMap(p => p.list(a, b))])].sort(), close: () => paks.forEach(p => p.close()) }
}
interface Mat { body: string; pics: string[] }
/** the materials the files describe themselves */
function materials(S: Src) { const o = new Map<string, Mat>(); for (const f of S.list('scripts/', '.shader')) for (const m of latin1(S.read(f)!).replace(/\/\/.*$/gm, '').matchAll(/^[ \t]*([\w/@.-]+)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/gm)) if (/^skins\//i.test(m[1])) o.set(bare(m[1]), { body: m[2], pics: [...m[2].matchAll(/\b(?:clampmap[xy]?|map|animmap\s+[\d.]+)\s+(?:clamp[xy]?\s+)?(\w[\w/@.-]*)/gi)].map(q => q[1].toLowerCase()) }); return o }
const same = (a: Uint8Array | null, b: Uint8Array | null) => !!a && !!b && Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0
const picOf = (R: { read(n: string): Uint8Array | null }, n: string) => { for (const e of EXT) { const d = R.read(bare(n) + e); if (d) return { e, d } } return null }
/** what is there to choose from */
export function offers(S: Src, game: Vfs): Offer[] {
  const M = materials(S)
  return S.list('xmodel/').map(f => f.slice(7)).filter(n => n && !n.includes('/')).map(n => {
    const b = S.read('xmodel/' + n)!; let h: ReturnType<typeof parseXModel>; try { h = parseXModel(b) } catch { return { n, stock: false, coll: false, lost: [], bad: 'game' as const } } const l = h.lods[0]; if (!l) return { n, stock: false, coll: false, lost: [], bad: 'mesh' as const }
    const mesh = S.read('xmodelsurfs/' + l.name) ?? game.read('xmodelsurfs/' + l.name), lost = [...new Set(l.skins)].filter(s => { const k = 'skins/' + bare(s), m = M.get(k); return !(m ? m.pics.some(p => picOf(S, p) || picOf(game, p)) : picOf(S, k) || picOf(game, k)) })
    return { n, stock: same(b, game.read('xmodel/' + n)) && (!S.read('xmodelsurfs/' + l.name) || same(S.read('xmodelsurfs/' + l.name), game.read('xmodelsurfs/' + l.name))) && [...new Set(l.skins)].every(s => { const q = M.has('skins/' + bare(s)) ? null : picOf(S, 'skins/' + s); return !q || same(q.d, picOf(game, 'skins/' + s)?.d ?? null) }), coll: h.collTris > 0, lost, ...(mesh ? {} : { bad: 'mesh' as const }) }
  })
}
/** the package of one model. The same files always give the same name */
export function packModel(S: Src, game: Vfs, n: string): { name: string; data: Uint8Array } | null {
  const src = S.read('xmodel/' + n); if (!src) return null; const h = parseXModel(src), M = materials(S), get = (f: string) => S.read(f) ?? game.read(f), sum = createHash('sha1').update(src); for (const l of h.lods) { const q = get('xmodelsurfs/' + l.name); if (q) sum.update(q) } for (const s of new Set(h.lods.flatMap(l => l.skins))) { const q = picOf(S, 'skins/' + s); if (q) sum.update(q.d) }
  const id = sum.digest('hex').slice(0, 6), clean = (s: string, max = 40) => s.toLowerCase().replace(/[^a-z0-9_]+/g, '_').slice(0, max), name = `own_${id}_${clean(n) || 'model'}`, out = new Map<string, Uint8Array>(), lod = (s: string) => `${id}_${clean(s)}`, text: string[] = []
  // pictures: what the game has under this name and is the same keeps its name
  const skin = (s: string) => { const k = 'skins/' + bare(s), m = M.get(k), q = m ? null : picOf(S, k); if (!m && (!q || same(q.d, picOf(game, k)?.d ?? null))) return s; const i = s.indexOf('@'), x = s.match(/\.\w{3}$/)?.[0] ?? '', to = (i < 0 ? '' : s.slice(0, i + 1).toLowerCase()) + id + '_' + clean(bare(s.slice(i + 1)))
    if (q) out.set(`skins/${to}${q.e}`, q.d)
    if (m && !text.some(t => t.startsWith(`skins/${to}${x}\r\n`))) { let body = m.body; for (const p of new Set(m.pics)) { const g = picOf(S, p); if (!g || same(g.d, picOf(game, p)?.d ?? null)) continue; const z = `skins/${id}_${clean(bare(p).replace(/^.*\//, ''))}`; out.set(z + g.e, g.d); body = body.replace(new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), z + g.e) } text.push(`skins/${to}${x}\r\n{${body.replace(/\r?\n/g, '\r\n')}}\r\n`) } return to + x }
  const done = skinModel(src, skin).data, v = new DataView(src.buffer, src.byteOffset, src.byteLength); let o = 26; const head = [Buffer.from(done.subarray(0, 26))]
  for (let i = 0; i < 3; i++) { const a = o; o += 4; const c = o; while (src[o]) o++; const l = latin1(src.subarray(c, o)); o++; head.push(Buffer.from(src.subarray(a, a + 4)), Buffer.from((l ? lod(l) : '') + '\0', 'latin1')); if (!l) continue; for (const d of ['xmodelsurfs/', 'xmodelparts/']) { const q = get(d + l); if (q) out.set(d + lod(l), q) } } void v
  out.set('xmodel/' + name, Buffer.concat([...head, Buffer.from(done.subarray(o))])); if (text.length) out.set(`scripts/${name}.shader`, Buffer.from(text.join('\r\n'), 'latin1'))
  return { name, data: zip([...out].map(([name, data]) => ({ name, data }))) }
}
/** the files of the models a mission uses; they travel with it */
export function ownFiles(used: string, dir: Vfs): { name: string; data: Uint8Array }[] {
  const o = new Map<string, Uint8Array>(); for (const n of new Set(used.match(OWNMODEL) ?? [])) { const e = [...dir.files.values()].find(q => q.name === 'xmodel/' + n); if (e) for (const q of dir.files.values()) if (q.pak === e.pak) o.set(q.name, dir.read(q.name)!) } return [...o].map(([name, data]) => ({ name, data }))
}
