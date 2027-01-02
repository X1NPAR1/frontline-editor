/** Runs the official tools on a built project and proves each step. */
import { CURTAINS } from './curtain.ts'
import { endOf, inkFile, inkTga, own } from './ending.ts'
import { textFiles } from './strings.ts'
import { litShort, writeEnts } from './entlump.ts'
import { cutBox } from './cut.ts'
import { isOwn, ownFiles } from './ownmodel.ts'
import { cutTints, lumDds, lumEnts, lumModel, lumSkin, tintMap } from './tint.ts'
import { relitOf } from './lightset.ts'
import type { Relit } from './lightset.ts'
import { relight, relitKeep } from './relight.ts'
import { isWinter, winterBsp, winterNames } from './season.ts'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import os from 'node:os'
import { quickTracks, rolling, spares, wheelSkin } from './wheels.ts'
import { airModel, airName, build, calmModel, calmSkin, skinModel, glowModel, tableName, quietName } from './compile.ts'
import type { Built } from './compile.ts'
import type { Game } from './assets.ts'
import { GLOWS } from './schema.ts'
import type { Project } from './schema.ts'
import { clothShaders } from './flags.ts'
import { cardShaders, ownShaders, softShaders } from './world.ts'
import { Vfs, zip } from './vfs.ts'
import { Bsp } from './bsp.ts'
import { entText, writeBsp } from './base.ts'
import { Brush, dot, mapText, planeOf } from './mapfile.ts'
import type { Ent, Prim, V3 } from './mapfile.ts'

export type Log = (step: string, text: string, frac: number) => void
export class BuildError extends Error { step: string; constructor(step: string, m: string) { super(m); this.step = step } }
/** the official tools now and then die in the middle without a word: such a step runs again, a step that names its error does not */
export async function run(...a: Parameters<typeof once>): ReturnType<typeof once> {
  for (let i = 0; ; i++) { const r = await once(...a); if (r.code === 0 || i > 1 || a[4]?.aborted || /error|leaked|\*{4}/i.test(r.out)) return r; a[3](`stopped without a message (${r.code}), once more`) }
}
function once(exe: string, args: string[], cwd: string, onLine: (s: string) => void, signal?: AbortSignal): Promise<{ code: number; out: string }> {
  return new Promise((res, rej) => {
    const c = spawn(exe, args, { cwd, windowsHide: true }); let out = ''; if (c.pid) try { os.setPriority(c.pid, 10) } catch { /* already gone */ }
    const f = (b: Buffer) => { const s = b.toString('latin1'); out += s; s.split(/[\r\n]+/).filter(Boolean).forEach(onLine) }; c.stdout.on('data', f); c.stderr.on('data', f); c.on('error', rej); c.on('close', code => res({ code: code ?? -1, out })); signal?.addEventListener('abort', () => c.kill())
  })
}
export interface Dirs { game: string; tools: string; runtime: string; wavs?: string; /** pictures of the user */ pics?: string; /** where finished work is kept */ cache?: string }
/** a changed original mission lives in its own folder next to Main, the game loads it with fs_game */
export const modOf = (p: Project) => p.whole ? 'fe_' + p.base : 'Main'
export const mapsDir = (p: Project, game: string) => path.join(game, modOf(p), 'maps')
/** everything a mission needs that the tables do not hold: copies of models and pictures, the loading picture, files of the user. It goes into the game and into the file that is shared */
export function extras(p: Project, b: Built, A: Game, d: Dirs): NonNullable<Built['extra']> { b.extra = Object.entries(b.twins).map(([n, f]) => ({ name: `textures/${n}${path.extname(f)}`, data: A.fs.read(f)! })); b.extra.push(...glowFiles(b, A, p.map), ...calmFiles(b, A), ...airFiles(b, A), ...runFiles(b, A), ...lumFiles(b, A), ...clothFiles(b, A), ...loadFiles(p, A, d)); { const have = new Set(b.extra.map(f => f.name)); b.extra.push(...ownFiles(usedOwn(b), A.fs).filter(f => !have.has(f.name))) } if (p.guest && A.guest) b.extra.push(...guestFiles(p, b, A)); if (p.whole && p.strs) b.extra.push(...textFiles(A.fs, p.strs).files.map(f => ({ name: f.name, data: Buffer.from(f.text, 'latin1') }))); return b.extra }
export function writeSources(p: Project, A: Game, d: Dirs, opt: { trace?: boolean; from?: string; lean?: number; net?: number; faint?: number; bury?: number } = {}): Built {
  const b = build(p, A, opt); b.extra = extras(p, b, A, d); const maps = mapsDir(p, d.game); const mod = path.join(d.game, modOf(p)), listed = path.join(mod, 'fe_files.txt'); if (p.whole) p.map = p.base!; fs.mkdirSync(maps, { recursive: true })
  if (b.gscs) { /* scripts of the last build go, saved games stay */ if (fs.existsSync(listed)) for (const n of fs.readFileSync(listed, 'latin1').split('\n')) if (/^[\w/-]+\.gsc$/.test(n)) fs.rmSync(path.join(mod, n), { force: true }); fs.writeFileSync(listed, scripts(b).map(q => q.name).join('\n')) }
  if (b.gscs) for (const f of scripts(b)) { const t = path.join(d.game, modOf(p), f.name); fs.mkdirSync(path.dirname(t), { recursive: true }); fs.writeFileSync(t, f.data) }
  else { fs.writeFileSync(path.join(maps, p.map + '.map'), b.map, 'latin1'); fs.writeFileSync(path.join(maps, p.map + '.gsc'), b.gsc, 'latin1') }
  fs.copyFileSync(d.runtime, path.join(maps, '_fe.gsc')); fs.writeFileSync(path.join(d.game, modOf(p), `zzz_${p.whole ? tableName(p) : p.map}.pk3`), zip(tables(p, b, d))); return b
}
/** everything a mission names, to look for models of the user in it */
const usedOwn = (b: Built) => [b.map, b.gsc, ...Object.values(b.gscs ?? {}), JSON.stringify([b.ents.map(e => e.k), b.glow, b.calm])].join('\n')
/** every mission is a package of its own and the game reads only one file of a name: material files carry the name of the mission */
/** copies of models that do not pulse, made on this computer from the user's own game */
function calmFiles(b: Built, A: Game) {
  const o = new Map<string, Uint8Array>(); for (const m of b.calm) { const src = A.fs.read('xmodel/' + m); if (!src) continue; const q = calmModel(src); o.set('xmodel/fe_calm_' + m, q.data); for (const s of q.skins) { const f = A.fs.read('skins/' + s); if (f) o.set('skins/' + calmSkin(s), f) } }
  return [...o].map(([name, data]) => ({ name, data }))
}
const airFiles = (b: Built, A: Game) => (b.air ?? []).flatMap(m => { const src = A.fs.read('xmodel/' + m); return src ? [{ name: 'xmodel/' + airName(m), data: airModel(src) }] : [] })
/** copies of vehicles whose wheels turn, made on this computer from the user's own game */
function runFiles(b: Built, A: Game) {
  const o = new Map<string, Uint8Array>(), h = b.run?.includes('vehicle_halftrack') && A.fs.read('vehicles/germanhalftrack'); if (h) o.set('vehicles/fe_halftrack', Buffer.from(quickTracks(Buffer.from(h).toString('latin1')), 'latin1')); for (const m of b.run ?? []) { const src = A.fs.read('xmodel/' + m); if (!src) continue; const off = spares(m, n => A.fs.read(n)), q = skinModel(src, (s, at) => off.has(at) ? s : wheelSkin(s)); o.set('xmodel/' + rolling(m), q.data); for (const s of q.skins) { const f = A.fs.read('skins/' + s); if (f) o.set('skins/' + wheelSkin(s), f) } }
  return [...o].map(([name, data]) => ({ name, data }))
}
/** copies of models in a light of their own, made on this computer from the user's own game */
function lumFiles(b: Built, A: Game) {
  const o = new Map<string, Uint8Array>(); for (const { k } of b.ents) { if (!k.fe_lum || !k.model) continue; const rgb = k.fe_lum.split(' ').map(Number), to = lumModel(k.model, rgb), src = o.has(to) ? null : A.fs.read(k.model); if (!src) continue
    // a picture that cannot be changed keeps its name
    const put = new Map<string, Uint8Array | null>(), name = (s: string) => { if (!put.has(s)) { const f = A.fs.read('skins/' + s); put.set(s, f && lumDds(f, rgb)) } return put.get(s) ? lumSkin(s, rgb) : s }
    o.set(to, skinModel(src, name).data); for (const [s, d] of put) if (d) o.set('skins/' + lumSkin(s, rgb), d) }
  return [...o].map(([name, data]) => ({ name, data }))
}
/** curtains in colours of their own, made on this computer from the user's own game */
const cloths = (b: Built) => CURTAINS.filter(c => c.from && b.map.includes(c.sh))
function clothFiles(b: Built, A: Game) { return cloths(b).flatMap(c => { const f = A.image(c.from!)?.file, src = f && A.fs.read(f); return src ? [{ name: `textures/${c.sh}${path.extname(f)}`, data: lumDds(src, c.rgb!) ?? src as Uint8Array }] : [] }) }
/** pulsing copies of models, made on this computer from the user's own game */
function glowFiles(b: Built, A: Game, map: string) {
  const o: { name: string; data: Uint8Array }[] = [], sh = new Map<string, string>()
  for (const q of b.glow) {
    const skin = `fe_glow_${q.color}_${Math.round(q.sec * 10)}`, src = A.fs.read('xmodel/' + q.model); if (!src) continue
    o.push({ name: 'xmodel/' + q.name, data: glowModel(src, skin) })
    sh.set(skin, `skins/${skin}\r\n{\r\n\tsurfaceparm nonsolid\r\n\tsurfaceparm trans\r\n\tpolygonOffset\r\n\tcull none\r\n\t{\r\n\t\tmap textures/fe/glow_${q.color}.tga\r\n\t\tblendFunc add\r\n\t\trgbGen wave sin 0.3 0.3 0 ${(1 / q.sec).toFixed(3)}\r\n\t}\r\n}\r\n`)
    const n = `textures/fe/glow_${q.color}.tga`; if (!o.some(x => x.name === n)) { const c = parseInt(GLOWS[q.color].c.slice(1), 16), t = Buffer.alloc(18 + 8 * 8 * 3); t[2] = 2; t[12] = 8; t[14] = 8; t[16] = 24; for (let i = 0; i < 64; i++) { t[18 + i * 3] = c & 255; t[19 + i * 3] = c >> 8 & 255; t[20 + i * 3] = c >> 16 } o.push({ name: n, data: t }) }
  }
  if (sh.size) o.push({ name: `scripts/fe_glow_${map}.shader`, data: Buffer.from([...sh.values()].join('\r\n'), 'latin1') })
  return o
}
/** a map from outside travels with everything of its own. Without its scenario only what is seen and heard goes along */
/** the engine shows levelshots/<map> while the map loads. A picture of the user is a file of his, one of the game is copied */
export const loadShot = (p: Project) => { const v = p.whole ? '' : endOf(p).load ?? ''; return v ? { from: v, to: `levelshots/${p.map}${path.extname(own(v) || v)}` } : null }
function loadFiles(p: Project, A: Game | null, d: Dirs) { const l = loadShot(p); if (!l) return []; const n = own(l.from), f = n && d.pics && path.join(d.pics, path.basename(n)), data = n ? f && fs.existsSync(f) ? fs.readFileSync(f) : null : A?.fs.read(l.from); return data ? [{ name: l.to, data }] : [] }
function guestFiles(p: Project, b: Built, A: Game) { const v = Vfs.of(A.guest), own = new Set([`maps/${p.base}.bsp`, 'maps/_fe.gsc', ...Object.keys(b.gscs ?? {}).map(n => n.toLowerCase())]), have = new Set(b.extra!.map(f => f.name.toLowerCase())); try { return v.list('').filter(n => !own.has(n) && !have.has(n) && (p.whole || !/^(maps|soundaliases|localizedstrings)\//.test(n))).map(name => ({ name, data: new Uint8Array(v.read(name)!) })) } finally { v.close() } }
const scripts = (b: Built) => [...Object.entries(b.gscs ?? {}).map(([n, t]) => ({ name: n, data: Buffer.from(t.replace(/\r?\n/g, '\r\n'), 'latin1') })), { name: 'maps/fe_extra.gsc', data: Buffer.from(b.gsc, 'latin1') }]
const tables = (p: Project, b: Built, d: Dirs) => {
  const w = tableName(p), o: { name: string; data: Uint8Array }[] = [{ name: `soundaliases/${p.whole ? w : p.map}.csv`, data: Buffer.from(b.csv, 'latin1') }]
  for (const l of ['english', 'french', 'german', 'italian', 'spanish']) o.push({ name: `localizedstrings/${l}/${w}.str`, data: Buffer.from(l === 'english' ? b.str : b.str.replaceAll('LANG_ENGLISH ', `LANG_${l.toUpperCase()} `), 'latin1') })
  for (const n of b.wavs) { const f = d.wavs && path.join(d.wavs, path.basename(n)); if (f && fs.existsSync(f)) o.push({ name: 'sound/fe/' + n.toLowerCase(), data: fs.readFileSync(f) }) }
  for (const n of b.pics ?? []) { const f = d.pics && path.join(d.pics, path.basename(n)); if (f && fs.existsSync(f)) o.push({ name: 'levelshots/fe/' + n.toLowerCase(), data: fs.readFileSync(f) }) }
  { const e = endOf(p); if (!p.whole && e.name?.trim() && e.ink) o.push({ name: inkFile(p.map), data: inkTga(e.ink) }) }
  for (const s of b.quiet) { const n = Math.round(s * 11025), w = Buffer.alloc(44 + n, 128); w.write('RIFF', 0); w.writeUInt32LE(36 + n, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(11025, 24); w.writeUInt32LE(11025, 28); w.writeUInt16LE(1, 32); w.writeUInt16LE(8, 34); w.write('data', 36); w.writeUInt32LE(n, 40); o.push({ name: 'sound/fe/' + quietName(s), data: w }) }
  if (p.season === 'winter' || [p.terrain.slope, ...p.terrain.paint].some(x => x?.startsWith('fe/')) || p.objs.some(x => x.t === 'river' || x.t === 'road' || x.t === 'mount') || p.env.farm || p.objs.some(x => ['house', 'building', 'rubble'].includes(x.t) && x.d.burn && x.d.burn !== 'none')) o.push(ownFile('fe_ground', ownShaders()))
  if (p.objs.some(x => (x.t === 'edge' && x.d.cards?.length) || (x.t === 'wall' && x.d.line === 'card') || (x.t === 'mount' && x.d.grow)) || p.env.farm) o.push(ownFile('fe_cards', cardShaders()))
  if (p.objs.some(x => x.t === 'camp') || JSON.stringify(p.objs.filter(x => x.t === 'house').map(x => x.d)).match(/fe\/|"m":"(flag|poster|sign)_/)) o.push(ownFile('fe_flags', clothShaders()))
  if (b.soft?.length) o.push(ownFile('fe_soft', softShaders(b.soft)))
  if (Object.keys(b.again).length) o.push({ name: `scripts/fe_again_${p.map}.shader`, data: Buffer.from(Object.entries(b.again).map(([n, t]) => `textures/${n}\r\n${t.replace(/\r?\n/g, '\r\n')}\r\n`).join('\r\n'), 'latin1') })
  return [...o, ...(b.extra ?? [])]
}
/** things with a light of their own name their copy at once: nothing changes the map afterwards there */
export const litNames = (map: string) => map.replace(/\{[^{}]*"fe_lum"\s+"([^"]+)"[^{}]*\}/g, (e, l) => e.replace(/("model"\s+")([^"*]+)"/, (_: string, a: string, m: string) => `${a}${lumModel(m, l.split(' ').map(Number))}"`))
/** the mission as plain files; what comes out of the game is only named, the build script takes it from the game of whoever builds it */
export function plainFiles(p: Project, A: Game, d: Dirs): { files: { name: string; data: Uint8Array }[]; copies: string[] } {
  const b = build(p, A), copies = Object.entries(b.twins).map(([n, f]) => `copy|${f}|textures/${n}${path.extname(f)}`), glow = glowFiles(b, A, p.map); b.extra = glow.filter(f => !f.name.startsWith('xmodel/')); { const l = loadShot(p); if (l && !own(l.from)) copies.push(`copy|${l.from}|${l.to}`); else b.extra.push(...loadFiles(p, null, d)) }
  for (const q of b.glow) copies.push(`skin|xmodel/${q.model}|xmodel/${q.name}|fe_glow_${q.color}_${Math.round(q.sec * 10)}`)
  for (const c of cloths(b)) { const f = A.image(c.from!)?.file; if (f) copies.push(`tint|${f}|textures/${c.sh}${path.extname(f)}|${c.rgb!.join(',')}`) }
  { const done = new Set<string>(), put = (l: string) => { if (!done.has(l)) { done.add(l); copies.push(l) } }; for (const { k } of b.ents) { if (!k.fe_lum || !k.model || isOwn(k.model.replace(/^xmodel\//, ''))) continue; const rgb = k.fe_lum.split(' ').map(Number), src = A.fs.read(k.model); if (!src) continue; const S = skinModel(src, s => { const f = A.fs.read('skins/' + s); return f && lumDds(f, rgb) ? lumSkin(s, rgb) : s }).skins; put(`reskin|${k.model}|${lumModel(k.model, rgb)}|${S.map(s => s + '>' + lumSkin(s, rgb)).join(';')}`); for (const s of S) put(`tint|skins/${s}|skins/${lumSkin(s, rgb)}|${rgb.join(',')}`) } }
  if (b.run?.includes('vehicle_halftrack')) copies.push('scroll|vehicles/GermanHalfTrack|vehicles/fe_halftrack|5.5')
  for (const m of b.run ?? []) { const src = A.fs.read('xmodel/' + m); if (!src) continue; const off = spares(m, n => A.fs.read(n)), k = skinModel(src, (s, at) => off.has(at) ? s : wheelSkin(s)).skins; copies.push(`reskin|xmodel/${m}|xmodel/${rolling(m)}|${[...k.map(s => s + '>' + wheelSkin(s)), ...[...off].map(q => '!' + q)].join(';')}`); for (const s of k) copies.push(`copy|skins/${s}|skins/${wheelSkin(s)}`) }
  for (const m of b.air ?? []) copies.push(`bare|xmodel/${m}|xmodel/${airName(m)}`)
  for (const m of b.calm) { const src = A.fs.read('xmodel/' + m); if (!src) continue; const k = calmModel(src).skins; copies.push(`skin|xmodel/${m}|xmodel/fe_calm_${m}|${k[0] ? calmSkin(k[0]).replace(/\.dds$/, '') : m}`); for (const s of k) copies.push(`copy|skins/${s}|skins/${calmSkin(s)}`) }
  return { files: [{ name: `maps/${p.map}.map`, data: Buffer.from(litNames(b.map), 'latin1') }, { name: `maps/${p.map}.gsc`, data: Buffer.from(b.gsc, 'latin1') }, { name: 'maps/_fe.gsc', data: fs.readFileSync(d.runtime) }, ...tables(p, b, d).map(f => ({ name: 'pk3/' + f.name, data: f.data }))], copies }
}
/** our scripts in a package under names of their own. A package goes before the loose files of the game, so a script with the common name
 *  would take the place of the newer one of every other mission */
const named = (l: { name: string; data: Uint8Array }[], map: string) => l.map(q => /\.gsc$/.test(q.name) ? { name: ownNames(q.name.slice(0, -4), map) + '.gsc', data: Buffer.from(ownNames(Buffer.from(q.data).toString('latin1'), map), 'latin1') } : q)
/** the finished package of a mission in memory, with the script as it is given here and not as it lies in the game */
export function readyPk3(p: Project, A: Game, d: Dirs): Buffer { const b = build(p, A); b.extra = extras(p, b, A, d); return zip(named([...tables(p, b, d), { name: `maps/${p.map}.bsp`, data: fs.readFileSync(path.join(mapsDir(p, d.game), p.map + '.bsp')) }, { name: `maps/${p.map}.gsc`, data: Buffer.from(b.gsc, 'latin1') }, { name: 'maps/_fe.gsc', data: fs.readFileSync(d.runtime) }], p.map)) }
export function exportPk3(p: Project, b: Built, A: Game, d: Dirs, out: string) { b.extra ??= extras(p, b, A, d); const m = mapsDir(p, d.game), f = [...tables(p, b, d), ...(p.whole ? scripts(b) : [])]; for (const n of [p.map + '.bsp', ...(p.whole ? [] : [p.map + '.gsc']), '_fe.gsc']) f.push({ name: 'maps/' + n, data: fs.readFileSync(path.join(m, n)) }); fs.writeFileSync(out, zip(named(f, p.map))) }
/** the package that puts a changed original mission in place of the stock one. The files of the game stay as they are: a package with a
 *  later name is read first. Its own scripts get names of their own, so several changed missions do not disturb each other */
export const placeFile = (game: string, base: string) => path.join(game, 'Main', `zzz_fe_orj_${base}.pk3`)
export function ownNames(text: string, base: string) { return text.replace(/\bmaps([\\/])(_fe|fe_extra)\b/g, (_, s, n) => `maps${s}${n}_${base}`) }
export function placeOrig(p: Project, b: Built, d: Dirs) {
  const base = p.base!, m = mapsDir(p, d.game), out = placeFile(d.game, base), f = named([...tables(p, b, d), ...scripts(b), { name: 'maps/_fe.gsc', data: fs.readFileSync(path.join(m, '_fe.gsc')) }], base)
  f.push({ name: `maps/${base}.bsp`, data: fs.readFileSync(path.join(m, base + '.bsp')) }); const t = out + '.new'; try { fs.writeFileSync(t, zip(f)); fs.renameSync(t, out) } catch (e) { fs.rmSync(t, { force: true }); throw e } return out
}
/** missions that stand in place of the original ones */
export const placed = (game: string) => { try { return fs.readdirSync(path.join(game, 'Main')).map(n => n.match(/^zzz_fe_orj_(\w+)\.pk3$/i)?.[1]).filter((n): n is string => !!n) } catch { return [] } }
/** q3map can fail to cut the ground into triangles over crumbs of a unit in its heights: whole numbers get through. False: they already are. */
export function evenGround(b: { ents: Ent[] }): boolean {
  let done = false; for (const e of b.ents) for (const q of e.prims) if (!(q instanceof Brush)) for (const r of q.rows) for (const v of r) { const z = Math.round(v[2]); if (z !== v[2]) { v[2] = z; done = true } }
  return done
}
/** q3map stops at a face that collapses while rounding. Hide the smallest drawn face at that place and try again. */
export function hideFace(b: { ents: Ent[] }, at: V3): { q: Prim; f: number } | null {
  let best: { q: Brush; f: number; a: number } | null = null
  for (const e of b.ents) for (const q of e.prims) {
    if (q instanceof Brush) {
      const pl = q.planes(); if (!pl.every(([n, D]) => dot(n, at) - D < 1.8)) continue
      const v = q.verts()
      q.faces.forEach((f, i) => { if (/^(common|sky)\//.test(f.sh) || Math.abs(dot(pl[i][0], at) - pl[i][1]) > 1.8) return; const c = v.filter(x => Math.abs(dot(pl[i][0], x) - pl[i][1]) < .2), a = [0, 1, 2].map(k => Math.max(...c.map(x => x[k])) - Math.min(...c.map(x => x[k]))).sort((x, y) => y - x); const s = a[0] * a[1]; if (!best || s < best.a) best = { q, f: i, a: s } })
    } else if (q.rows.length === 2 && !best && q.rows.flat().some(x => [0, 1, 2].every(i => Math.abs(x[i] - at[i]) < 1.3))) { e.prims.splice(e.prims.indexOf(q), 1); return { q, f: -1 } }
  }
  const r = best as { q: Brush; f: number } | null; if (!r) return null; r.q.faces[r.f].sh = 'common/caulk'; return r
}
/** original map: the stock file with our entity list; q3map only runs for things that were added */
/** Every map brings these along, and of files with one name the tools and the game read only one. So the name follows the content: a map of an older version cannot hide what is new. */
export const ownFile = (name: string, text: string) => ({ name: `scripts/${name}_${createHash('sha1').update(text).digest('hex').slice(0, 8)}.shader`, data: Buffer.from(text, 'latin1') })
/** the ready map with the light the user wants; null: its own */
export async function litBase(A: Game, base: string, r: Relit | null, d: Dirs, log: Log, signal?: AbortSignal) {
  if (!r) return null; const bin = d.tools
  return relight(A.bsp(base), base, r, path.join(d.game, 'Main', 'maps'), d.cache ?? null, async (f, part) => { log('light', '', .1 + part * .4); const q = await litShort(f, () => run(path.join(bin, 'flare.exe'), ['-Fast', '-sundiffusesamples', '4', f], bin, s => log('light', s, .1 + part * .4), signal)); if (q.code !== 0) throw new BuildError('light', q.out.trim().split(/[\r\n]+/).slice(-3).join(' | ').slice(-300)) })
}
export async function compileBase(p: Project, built: Built, A: Game, d: Dirs, quality: 'fast' | 'full', log: Log, signal?: AbortSignal) {
  const f = path.join(mapsDir(p, d.game), p.map + '.bsp'), side = p.whole ? { ...p, map: 'fe_w_' + p.map } : p, main = path.join(d.game, 'Main', 'maps', side.map); let add: Bsp | null = null, r: Awaited<ReturnType<typeof compileMap>> = { warn: [], hidden: 0, soups: 0, indexes: 0, light: 0 }
  if (built.helper) { if (p.whole) { fs.mkdirSync(path.dirname(main), { recursive: true }); fs.writeFileSync(main + '.map', built.map, 'latin1') } r = await compileMap(side, { ...built, ents: built.helper }, d, quality, log, signal); add = new Bsp(fs.readFileSync(main + '.bsp')); if (p.whole) for (const x of ['.map', '.bsp', '.prt', '.lin', '.q3map.log']) fs.rmSync(main + x, { force: true }) }
  const own = built.ents.filter(e => !e.prims.length && e.k.classname !== 'light').map(e => e.k); const want = relitOf(p.env.relit), lit = await litBase(A, p.base!, want, d, log, signal), T = cutTints(p.objs, cutBox), b0 = lit ?? A.bsp(p.base!), b1 = T.length ? new Bsp(tintMap(new Uint8Array(b0.v.buffer, b0.v.byteOffset, b0.v.byteLength), T)) : b0; log('bsp', '', .8); const E1 = [...(lit ? relitKeep(built.keep!, lit, want!) : built.keep!), ...own], out = writeBsp(b1, E1.some(e => e.fe_lum) ? lumEnts(E1) : E1, add, built.cuts); const sh = A.bsp(p.base!).shaders; fs.writeFileSync(f, isWinter(p) ? winterBsp(out, winterNames(sh, A).names, sh) : out); return r
}
/** things with a light of their own: in the finished file */
export function ownLight(file: string, built: Built) {
  const T = built.tints ?? [], b = fs.readFileSync(file), E = new Bsp(b).ents, m = E.some(e => e.fe_lum); if (!T.length && !m) return
  const t = Buffer.from(tintMap(b, T)); fs.writeFileSync(file, m ? writeEnts(t, entText(lumEnts(E)).replace(/\0$/, '')) : t)
}
/** no more than this many seconds for the light of the sky */
export const MOSTLIGHT = 600
/** how many seconds flare still needs, by its own words: "1.65% complete, 2:37 done, 2:35:46 remaining" */
export function leftOf(s: string): number | null { const m = [...s.matchAll(/complete, [^%]*? done, (?:(\d+) seconds?|([\d:]+)) remaining/g)].at(-1); return !m ? null : m[1] ? +m[1] : m[2].split(':').reduce((a, q) => a * 60 + +q, 0) }
export async function compileMap(p: Project, built: Built, d: Dirs, quality: 'fast' | 'full', log: Log, signal?: AbortSignal) {
  const base = path.join(d.game, 'Main', 'maps', p.map), bin = d.tools, tail = (s: string) => s.trim().split(/[\r\n]+/).slice(-3).join(' | ').slice(-300)
  for (const e of ['.bsp', '.prt', '.lin']) fs.rmSync(base + e, { force: true })
  const bsp = () => run(path.join(bin, 'q3map.exe'), ['-samplesize', quality === 'full' ? ({ soft: '24', sharp: '8' } as Record<string, string>)[p.env.shq] ?? '16' : '32', base + '.map'], bin, s => log('bsp', s, .1), signal)
  const known = [...built.spots ?? []], spot = (m: RegExpMatchArray) => { const v: V3 = [+m[1], +m[2], +m[3]]; if (!hideFace(built, v)) return false; built.spots?.push(v); return true }
  if (known.filter(v => hideFace(built, v)).length) fs.writeFileSync(base + '.map', mapText(built.ents), 'latin1')
  log('bsp', '', 0); let r = await bsp(), hidden = 0
  // it names one place at a time: when it stops there again, twice as many faces are hidden before the next try
  for (let m, was = '', much = 1; hidden < 60 && (m = r.out.match(/Degenerate triangle.*ref pos = \((\S+) (\S+) (\S+)\)/)) && spot(m);) { hidden++; much = m[0] === was ? much * 2 : 1; was = m[0]; for (let i = 1; i < much && hidden < 60 && spot(m); i++) hidden++; fs.writeFileSync(base + '.map', mapText(built.ents), 'latin1'); r = await bsp() }
  if (/triangulation failed/.test(r.out) && evenGround(built)) { fs.writeFileSync(base + '.map', mapText(built.ents), 'latin1'); r = await bsp() }
  fs.writeFileSync(base + '.q3map.log', r.out)
  if (fs.existsSync(base + '.lin') || /leaked/i.test(r.out)) throw new BuildError('leak', tail(r.out)); if (r.code !== 0 || !fs.existsSync(base + '.bsp')) throw new BuildError('bsp', tail(r.out))
  const warn = r.out.split(/[\r\n]+/).filter(l => /MAX_|not found|degenerate|duplicate plane|bad (brush|side)|couldn't|error/i.test(l)).slice(0, 20)
  log('vis', '', .25); r = await run(path.join(bin, 'q3map.exe'), ['-vis', ...(quality === 'fast' ? ['-fast'] : []), base + '.map'], bin, s => log('vis', s, .3), signal); if (r.code !== 0) throw new BuildError('vis', tail(r.out))
  log('light', '', .4); const flare = (a: string[], sig = signal, see?: (s: string) => void) => litShort(base + '.bsp', () => run(path.join(bin, 'flare.exe'), [...a, base + '.bsp'], bin, s => { log('light', s, .55); see?.(s) }, sig))
  if (quality === 'fast') r = await flare(['-Fast', '-MergeOccluders', '-sundiffusesamples', '4'])
  else {
    // the light of the whole sky takes hours on a rich map: when it says so itself, the sky is taken from straight above, which takes seconds. All else stays as fine
    const stop = new AbortController(), pass = () => stop.abort(), dark = fs.readFileSync(base + '.bsp'); let at = 0, long = false; signal?.addEventListener('abort', pass)
    r = await flare(['-MergeOccluders', '-sundiffusesamples', ({ soft: '4', sharp: '10' } as Record<string, string>)[p.env.shq] ?? '6'], stop.signal, s => { const left = leftOf(s); if (left === null || long) return; if (left <= MOSTLIGHT) { at = 0; return } at ||= Date.now(); if (Date.now() - at > 25000) { long = true; stop.abort() } })
    signal?.removeEventListener('abort', pass); if (long && !signal?.aborted) { fs.writeFileSync(base + '.bsp', dark); log('light', 'the light of the sky is made the short way', .5); r = await flare(['-MergeOccluders', '-FastDiffuseSun']) }
  }
  const b = new Bsp(fs.readFileSync(base + '.bsp')); if (r.code !== 0 || !b.lump[1].len && !p.base) throw new BuildError('light', tail(r.out))
  ownLight(base + '.bsp', built)
  return { warn, hidden, soups: b.soups.length, indexes: b.soups.reduce((s, q) => s + q.ni, 0), light: b.lump[1].len }
}
