/** Runs the official tools on a built project and proves each step. */
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import os from 'node:os'
import { build } from './compile.ts'
import type { Built } from './compile.ts'
import type { Game } from './assets.ts'
import type { Project } from './schema.ts'
import { zip } from './vfs.ts'
import { Bsp } from './bsp.ts'
import { writeBsp } from './base.ts'
import { Brush, dot, mapText, planeOf } from './mapfile.ts'
import type { Ent, Prim, V3 } from './mapfile.ts'

export type Log = (step: string, text: string, frac: number) => void
export class BuildError extends Error { step: string; constructor(step: string, m: string) { super(m); this.step = step } }
export function run(exe: string, args: string[], cwd: string, onLine: (s: string) => void, signal?: AbortSignal): Promise<{ code: number; out: string }> {
  return new Promise((res, rej) => {
    const c = spawn(exe, args, { cwd, windowsHide: true }); let out = ''; if (c.pid) try { os.setPriority(c.pid, 10) } catch { /* already gone */ }
    const f = (b: Buffer) => { const s = b.toString('latin1'); out += s; s.split(/[\r\n]+/).filter(Boolean).forEach(onLine) }; c.stdout.on('data', f); c.stderr.on('data', f); c.on('error', rej); c.on('close', code => res({ code: code ?? -1, out })); signal?.addEventListener('abort', () => c.kill())
  })
}
export interface Dirs { game: string; tools: string; runtime: string; wavs?: string }
export function writeSources(p: Project, A: Game, d: Dirs, opt: { trace?: boolean; from?: string } = {}): Built {
  const b = build(p, A, opt); b.extra = Object.entries(b.twins).map(([n, f]) => ({ name: `textures/${n}${path.extname(f)}`, data: A.fs.read(f)! })); const maps = path.join(d.game, 'Main', 'maps'); fs.mkdirSync(maps, { recursive: true })
  fs.writeFileSync(path.join(maps, p.map + '.map'), b.map, 'latin1'); fs.writeFileSync(path.join(maps, p.map + '.gsc'), b.gsc, 'latin1')
  fs.copyFileSync(d.runtime, path.join(maps, '_fe.gsc')); fs.writeFileSync(path.join(d.game, 'Main', `zzz_${p.map}.pk3`), zip(tables(p, b, d))); return b
}
const tables = (p: Project, b: Built, d: Dirs) => {
  const w = p.map.replace(/[^a-z0-9]/g, ''), o: { name: string; data: Uint8Array }[] = [{ name: `soundaliases/${p.map}.csv`, data: Buffer.from(b.csv, 'latin1') }]
  for (const l of ['english', 'french', 'german', 'italian', 'spanish']) o.push({ name: `localizedstrings/${l}/${w}.str`, data: Buffer.from(l === 'english' ? b.str : b.str.replaceAll('LANG_ENGLISH ', `LANG_${l.toUpperCase()} `), 'latin1') })
  for (const n of b.wavs) { const f = d.wavs && path.join(d.wavs, path.basename(n)); if (f && fs.existsSync(f)) o.push({ name: 'sound/fe/' + n.toLowerCase(), data: fs.readFileSync(f) }) }
  return [...o, ...(b.extra ?? [])]
}
export function exportPk3(p: Project, b: Built, d: Dirs, out: string) { const m = path.join(d.game, 'Main', 'maps'), f = tables(p, b, d); for (const n of [p.map + '.bsp', p.map + '.gsc', '_fe.gsc']) f.push({ name: 'maps/' + n, data: fs.readFileSync(path.join(m, n)) }); fs.writeFileSync(out, zip(f)) }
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
export async function compileBase(p: Project, built: Built, A: Game, d: Dirs, quality: 'fast' | 'full', log: Log, signal?: AbortSignal) {
  const f = path.join(d.game, 'Main', 'maps', p.map + '.bsp'); let add: Bsp | null = null, r: Awaited<ReturnType<typeof compileMap>> = { warn: [], hidden: 0, soups: 0, indexes: 0, light: 0 }
  if (built.helper) { r = await compileMap(p, { ...built, ents: built.helper }, d, quality, log, signal); add = new Bsp(fs.readFileSync(f)) }
  const own = built.ents.filter(e => !e.prims.length && e.k.classname !== 'light').map(e => e.k); log('bsp', '', .8); fs.writeFileSync(f, writeBsp(A.bsp(p.base!), [...built.keep!, ...own], add)); return r
}
export async function compileMap(p: Project, built: Built, d: Dirs, quality: 'fast' | 'full', log: Log, signal?: AbortSignal) {
  const base = path.join(d.game, 'Main', 'maps', p.map), bin = d.tools, tail = (s: string) => s.trim().split(/[\r\n]+/).slice(-3).join(' | ').slice(-300)
  for (const e of ['.bsp', '.prt', '.lin']) fs.rmSync(base + e, { force: true })
  const bsp = () => run(path.join(bin, 'q3map.exe'), ['-samplesize', quality === 'full' ? ({ soft: '24', sharp: '8' } as Record<string, string>)[p.env.shq] ?? '16' : '32', base + '.map'], bin, s => log('bsp', s, .1), signal)
  log('bsp', '', 0); let r = await bsp(), hidden = 0
  for (let m; hidden < 60 && (m = r.out.match(/Degenerate triangle.*ref pos = \((\S+) (\S+) (\S+)\)/)) && hideFace(built, [+m[1], +m[2], +m[3]]); hidden++) { fs.writeFileSync(base + '.map', mapText(built.ents), 'latin1'); r = await bsp() }
  fs.writeFileSync(base + '.q3map.log', r.out)
  if (fs.existsSync(base + '.lin') || /leaked/i.test(r.out)) throw new BuildError('leak', tail(r.out)); if (r.code !== 0 || !fs.existsSync(base + '.bsp')) throw new BuildError('bsp', tail(r.out))
  const warn = r.out.split(/[\r\n]+/).filter(l => /MAX_|not found|degenerate|duplicate plane|bad (brush|side)|couldn't|error/i.test(l)).slice(0, 20)
  log('vis', '', .25); r = await run(path.join(bin, 'q3map.exe'), ['-vis', ...(quality === 'fast' ? ['-fast'] : []), base + '.map'], bin, s => log('vis', s, .3), signal); if (r.code !== 0) throw new BuildError('vis', tail(r.out))
  log('light', '', .4); r = await run(path.join(bin, 'flare.exe'), [...(quality === 'fast' ? ['-Fast'] : []), '-sundiffusesamples', quality === 'fast' ? '4' : ({ soft: '4', sharp: '10' } as Record<string, string>)[p.env.shq] ?? '6', base + '.bsp'], bin, s => log('light', s, .55), signal)
  const b = new Bsp(fs.readFileSync(base + '.bsp')); if (r.code !== 0 || !b.lump[1].len) throw new BuildError('light', tail(r.out))
  return { warn, hidden, soups: b.soups.length, indexes: b.soups.reduce((s, q) => s + q.ni, 0), light: b.lump[1].len }
}
