/** A map from outside: somebody's old .bsp, .map or .pk3. Everything that belongs to it and is not part of the game is packed into one file on this computer; the editor then treats it like an original mission. Node only. */
import fs from 'node:fs'
import path from 'node:path'
import { Bsp } from './bsp.ts'
import { latin1 } from './bin.ts'
import { Vfs, zip } from './vfs.ts'
export interface Pick { file: string; kind: 'pk3' | 'bsp' | 'map'; maps: { m: string; bsp: boolean; gsc: boolean }[] }
export class GuestError extends Error { why: 'none' | 'game' | 'read' | 'tools'; constructor(why: GuestError['why'], m = why as string) { super(m); this.why = why } }
/** finds files of the map: in its package, or next to it as in a folder Main */
interface Find { read(n: string): Uint8Array | null; list(pre: string, suf: string): string[]; close(): void }
const STOCK = /^(localized_[a-z]+_)?pak[0-9a-z]\.pk3$/i, OURS = /^zzz_(fe_|.*_fe)/i
export const nameOf = (f: string) => path.basename(f).replace(/\.\w+$/, '').toLowerCase().replace(/[^a-z0-9_]+/g, '_')
export function rootOf(file: string) { const d = path.dirname(file); return path.basename(d).toLowerCase() === 'maps' ? path.dirname(d) : d }
function folder(file: string): Find {
  const root = rootOf(file), flat = root === path.dirname(file), paks: Vfs[] = [], real = (n: string) => { const L = [path.join(root, n), ...(flat ? [path.join(root, path.basename(n))] : [])]; return L.find(q => fs.existsSync(q) && fs.statSync(q).isFile()) }
  for (const f of fs.readdirSync(root).filter(f => /\.pk3$/i.test(f) && !STOCK.test(f) && !OURS.test(f)).sort().reverse()) { try { paks.push(Vfs.of(path.join(root, f))) } catch { /* not a package */ } }
  const dir = (pre: string) => { const d = path.join(root, pre); return fs.existsSync(d) && fs.statSync(d).isDirectory() ? fs.readdirSync(d).map(n => pre + n) : [] }
  return { read: n => { const f = real(n); if (f) return fs.readFileSync(f); for (const p of paks) { const b = p.read(n); if (b) return b } return null },
    list: (pre, suf) => [...new Set([...dir(pre), ...(flat && pre === 'maps/' ? fs.readdirSync(root).map(n => 'maps/' + n) : []), ...paks.flatMap(p => p.list(pre, suf))].map(n => n.toLowerCase()).filter(n => n.endsWith(suf)))], close: () => paks.forEach(p => p.close()) }
}
const pack = (file: string): Find => { const v = Vfs.of(file); return { read: n => v.read(n), list: (a, b) => v.list(a, b), close: () => v.close() } }
const open = (file: string) => /\.pk3$/i.test(file) ? pack(file) : folder(file)
/** which maps are in the chosen file */
export function lookInto(file: string): Pick {
  const kind = path.extname(file).slice(1).toLowerCase() as Pick['kind']; if (!['pk3', 'bsp', 'map'].includes(kind)) throw new GuestError('read')
  let F: Find; try { F = open(file) } catch { throw new GuestError('read') }
  try {
    const gsc = (m: string) => !!F.read(`maps/${m}.gsc`)
    if (kind !== 'pk3') { const m = nameOf(file); return { file, kind, maps: [{ m, bsp: kind === 'bsp', gsc: gsc(m) }] } }
    const b = F.list('maps/', '.bsp').map(n => n.slice(5, -4)), s = F.list('maps/', '.map').map(n => n.slice(5, -4)).filter(m => !b.includes(m)), L = [...b.map(m => ({ m, bsp: true, gsc: gsc(m) })), ...s.map(m => ({ m, bsp: false, gsc: gsc(m) }))].filter(q => !q.m.includes('/')); if (!L.length) throw new GuestError('none'); return { file, kind, maps: L }
  } finally { F.close() }
}
const CALL = /\b((?:maps|animscripts|character|aitype|xmodelalias|codescripts|common_scripts)(?:\\+\w+)+)\s*::/gi
/** without a script of its own the map still needs the usual beginning */
export const BARE = 'main()\r\n{\r\n\tmaps\\_load::main();\r\n}\r\n'
/** collects the map with everything it needs that the game does not have. `make` turns a .map into a .bsp */
export async function gather(o: { file: string; m: string; script: boolean }, stock: Vfs, make: (map: Uint8Array, name: string) => Promise<Uint8Array>): Promise<{ files: { name: string; data: Uint8Array }[]; lost: string[] }> {
  const F = open(o.file), out = new Map<string, Uint8Array>(), lost: string[] = [], base = `maps/${o.m}`, same = (n: string, b: Uint8Array) => { const s = stock.read(n); return !!s && Buffer.compare(s, Buffer.from(b)) === 0 }
  const take = (n: string, must = false) => { n = n.toLowerCase(); if (out.has(n)) return out.get(n)!; const b = F.read(n); if (!b) { if (must && !stock.has(n)) lost.push(n); return null } if (same(n, b)) return null; out.set(n, b); return b }
  try {
    const raw = /\.bsp$/i.test(o.file) ? fs.readFileSync(o.file) : /\.map$/i.test(o.file) ? null : F.read(base + '.bsp'), src = raw ? null : /\.map$/i.test(o.file) ? fs.readFileSync(o.file) : F.read(base + '.map'); if (!raw && !src) throw new GuestError('none')
        if (src && /^\s*iwmap\s+\d/.test(latin1(src.subarray(0, 40)))) throw new GuestError('game')
    const bsp = raw ?? Buffer.from(await make(src!, o.m)); let b: Bsp; try { b = new Bsp(bsp) } catch { throw new GuestError('game') } out.set(base + '.bsp', bsp)
    // scripts: its own ones, then whatever they call and the game does not have
    if (o.script) {
      const todo = [base + '.gsc']; while (todo.length) { const n = todo.pop()!; if (out.has(n)) continue; const t = take(n, n !== base + '.gsc'); if (t) for (const m of latin1(t).replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(CALL)) { const q = m[1].toLowerCase().replace(/\\+/g, '/') + '.gsc'; if (!out.has(q) && q !== 'maps/_fe.gsc') todo.push(q) } }
      if (!out.has(base + '.gsc') && !stock.has(base + '.gsc')) out.set(base + '.gsc', Buffer.from(BARE, 'latin1'))
    }
    // tables of sounds and texts
    for (const n of F.list('soundaliases/', '.csv')) if (!stock.has(n)) { const t = latin1(F.read(n)!); if (n.includes(o.m) || t.toLowerCase().includes(o.m)) { take(n); for (const l of t.split(/\r?\n/)) for (const c of l.split(',')) if (/\.(wav|mp3)$/i.test(c.trim())) take('sound/' + c.trim().replace(/\\/g, '/')) } }
    for (const l of ['english', 'french', 'german', 'italian', 'spanish']) for (const n of F.list(`localizedstrings/${l}/`, '.str')) if (!stock.has(n) && !/\/fe_/.test(n)) take(n)
    // materials: the picture by name, or what the material file names
    const shaders = new Map<string, { f: string; pics: string[] }>(); for (const n of F.list('scripts/', '.shader')) if (!stock.has(n)) for (const m of latin1(F.read(n)!).replace(/\/\/.*$/gm, '').matchAll(/^[ \t]*([\w/@.-]+)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/gm)) shaders.set(m[1].toLowerCase().replace(/^textures\//, ''), { f: n, pics: [...m[2].matchAll(/(?:map|clampmap|qer_editorimage)\s+(\w[\w/@.-]*)/gi)].map(q => q[1].toLowerCase()) })
    const pic = (n: string, must: boolean) => { const c = n.toLowerCase().replace(/\.(tga|dds|jpg)$/, ''), E = ['.dds', '.tga', '.jpg']; if (E.some(e => stock.has(c + e))) return; for (const e of E) if (take(c + e)) return; if (must) lost.push(c) }
    const material = (dir: string, s: string) => { const h = shaders.get(s.toLowerCase()); if (h) { take(h.f); h.pics.forEach(q => pic(q, false)) } else pic(dir + s, !/^(common|sky|noshader)/i.test(s)) }; for (const s of b.shaders) material('textures/', s)
    // models with their parts and skins
    const models = new Set<string>(); for (const e of b.ents) for (const v of Object.values(e)) if (/^xmodel\//i.test(v)) models.add(v.toLowerCase().slice(7)); if (o.script) for (const [n, t] of out) if (n.endsWith('.gsc')) for (const m of latin1(t).matchAll(/"xmodel\/([^"]+)"/gi)) models.add(m[1].toLowerCase())
    for (const m of models) { if (stock.has('xmodel/' + m)) continue; const t = take('xmodel/' + m, true); if (t) for (const w of latin1(t).matchAll(/[\w@.-]{3,}/g)) { const q = w[0].toLowerCase(); for (const d of ['xmodelsurfs/', 'xmodelparts/']) if (!stock.has(d + q)) take(d + q); if (F.read(`skins/${q}.dds`) || F.read(`skins/${q}.tga`)) pic('skins/' + q, false) } }
    for (const [n, t] of [...out]) if (n.endsWith('.gsc')) { for (const m of latin1(t).matchAll(/"(fx\/[^"]+\.efx)"/gi)) if (!stock.has(m[1])) take(m[1]); for (const m of latin1(t).matchAll(/%(\w+)/g)) if (!stock.has('xanim/' + m[1])) take('xanim/' + m[1]) }
    take(`levelshots/${o.m}.dds`)
    return { files: [...out].map(([name, data]) => ({ name, data })), lost: [...new Set(lost)] }
  } finally { F.close() }
}
export const packGuest = (files: { name: string; data: Uint8Array }[]) => zip(files)
