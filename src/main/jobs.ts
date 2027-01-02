/** What takes longer than a moment: reading the files of the game, checks and builds.
 *  It runs in processes of its own (work.ts), never in that of the window. */
import { Brush } from '../core/mapfile.ts'
import type { V3 } from '../core/mapfile.ts'
import { outsideOf } from '../core/shutoff.ts'
import { gameTexts } from '../core/strings.ts'
import { badNodes, dropNodes } from '../core/repair.ts'
import { stockOf } from '../core/posts.ts'
import { repoFiles } from '../core/repofiles.ts'
import { PackError, linked, packFiles } from '../core/pack.ts'
import { readPack } from '../core/packlist.ts'
import type { Pack } from '../core/packlist.ts'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import type { ChildProcess } from 'node:child_process'
import { Game } from '../core/assets.ts'
import { Vfs } from '../core/vfs.ts'
import { mend } from '../core/mend.ts'
import { check } from '../core/check.ts'
import { build, mapName, tableName } from '../core/compile.ts'
import type { Built } from '../core/compile.ts'
import { toBatches } from '../core/tris.ts'
import { offers, openSrc, packModel } from '../core/ownmodel.ts'
import { GuestError, gather, lookInto, packGuest } from '../core/guest.ts'
import { importBase, importWhole, layMeshes, lightPages, meshes } from '../core/base.ts'
import { parseXAnim } from '../core/xanim.ts'
import { FULL, LEAN, cureOf, withCure } from '../core/cure.ts'
import type { Eased } from '../core/cure.ts'
import { buildKeys, swapEnts } from '../core/swap.ts'
import { cutBox, findPiece, lookOf } from '../core/cut.ts'
import { lightOf, relitOf } from '../core/lightset.ts'
import { Bsp } from '../core/bsp.ts'
import { cutTints, tintMap } from '../core/tint.ts'
import type { Tint } from '../core/tint.ts'
import { BuildError, compileBase, compileMap, litBase, exportPk3, readyPk3, mapsDir, modOf, placeOrig, writeSources } from '../core/pipeline.ts'
import type { L, Project } from '../core/schema.ts'
import { isReady, makeReady, readyKey, stampDir, stampOf } from '../core/asbuilt.ts'
import { createHash } from 'node:crypto'
import { sketch } from '../core/sketch.ts'
import os from 'node:os'
import { startPool } from './sealpool.ts'
import { P, at, coverOf, packMaps, readJ } from './disk.ts'
import type { Ctx, Settings } from './disk.ts'
import { running } from './tools.ts'

let C: Ctx = null!, S: Settings = null!, res = '', say: (ch: string, d: any) => void = () => { }, hold: ReturnType<typeof startPool> | null = null, own = 0
let game: Game | null = null, cur: AbortController | null = null, play: ChildProcess | null = null
const send = (ch: string, d: any) => say(ch, d)
export const listen = (f: typeof say) => { say = f }
/** a map from outside stays the one its build began with */
export function setCtx(x: Ctx) { C = x; S = x.S; res = x.res; at.home = x.home; if (!cur) useGuest(x.guest); if (x.own !== own) { own = x.own; game?.addOwn(ownList()) } }
export const halt = () => cur?.abort()
/** builds and checks look at closed houses with helpers; what was found stays on the disk for the next time */
export const begin = (kind: string) => { if (kind !== 'look') hold = startPool(path.join(__dirname, 'sealwork.cjs'), P('build', 'seal.json'), C.version, kind === 'check' ? 3 : undefined) }
const defs = () => readJ<any[]>(path.join(res, 'catalog/buildings.json'), []).filter(b => !b.tags.includes('broken'))
/** package of the map from outside that is open now ('' = none) */
let guest = ''
const guestFile = (id: string) => /^[a-z0-9_]+$/.test(id) ? P('foreign', id + '.pk3') : ''
const useGuest = (id = '') => { const f = id ? guestFile(id) : ''; if (f && !fs.existsSync(f)) return false; guest = f; return true }
const G = () => { if (!game || game.dir !== S.game || game.guest !== guest) { game?.fs.close(); game = new Game(S.game, defs(), guest); game.addOwn(ownList()) } return game }
/** models of the user, each one a package in the folder of the program */
const ownDir = () => path.dirname(P('models', 'x')), ownList = () => fs.readdirSync(ownDir()).filter(n => /^own_\w+\.pk3$/.test(n)).map(n => path.join(ownDir(), n))
/** reads the chosen file, packs what belongs to the map and opens it */
async function takeGuest(o: { file: string; m: string; whole: boolean; script: boolean; men: boolean }) {
  if (cur) return { why: 'busy' }; const was = guest, ac = cur = new AbortController()
  try {
    useGuest(''); const make = async (map: Uint8Array) => {
      const tg = toolGame(); if (!fs.existsSync(path.join(tg, 'Tools/bin/q3map.exe'))) throw new GuestError('tools'); const n = 'fe_in_' + o.m, at = path.join(tg, 'Main', 'maps', n)
      try { fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at + '.map', map); await compileMap({ map: n, env: {}, base: o.m } as Project, { ents: [] } as unknown as Built, { ...dirs(), game: tg, tools: path.join(tg, 'Tools/bin') }, 'fast', (s, l, f) => send('guest', { step: s, frac: f }), ac.signal); return new Uint8Array(fs.readFileSync(at + '.bsp')) } finally { for (const x of ['.map', '.bsp', '.prt', '.lin', '.poly', '.q3map.log']) fs.rmSync(at + x, { force: true }) }
    }
    const r = await gather(o, G().fs, make), z = packGuest(r.files), id = o.m + '_' + createHash('sha1').update(z).digest('hex').slice(0, 8), f = guestFile(id); if (!fs.existsSync(f)) fs.writeFileSync(f, z); useGuest(id)
    const p = o.whole ? importWhole(G(), o.m) : importBase(G(), o.m, { men: o.men }); p.title = o.m; p.guest = { id, from: path.basename(o.file), ...(G().bsp(o.m).lump[31].len ? {} : { bare: true }) }
    return { p, lost: r.lost.map(n => n.replace(/^textures\//, '')).slice(0, 200), script: r.files.some(q => q.name === `maps/${o.m}.gsc`) }
  } catch (e: any) { guest = was; return e instanceof GuestError ? { why: e.why } : { why: 'build', log: String(e?.message ?? e).slice(0, 400) } } finally { cur = null }
}
let lit0: { m: string; b: Bsp } | null = null
const dirs = () => ({ game: S.game, tools: path.join(S.game, 'Tools', 'bin'), runtime: path.join(res, 'game/_fe.gsc'), wavs: P('sounds', 'x').slice(0, -2), pics: P('pics', 'x').slice(0, -2), cache: P('light', 'x').slice(0, -2) })
/** The build tools look for a folder called "Call of Duty" in the path. */
function toolGame() { if (/[\\/]call of duty([\\/]|$)/i.test(S.game)) return S.game; const j = P('link', 'Call of Duty'); try { fs.rmdirSync(j) } catch { /* not there */ } fs.symlinkSync(S.game, j, 'junction'); return j }
const wait = (ms: number) => new Promise(r => setTimeout(r, ms))
/** starts the game, returns when it ends, when the pattern was seen in its log, or after the time limit */
async function startGame(map: string, mod: string, extra: string[], until?: RegExp, limit = 120, sig?: AbortSignal) {
  const log = path.join(S.game, mod, 'console.log'); for (const f of [log, path.join(S.game, '__CoDSP')]) fs.rmSync(f, { force: true })
  const args = ['+set', 'com_introPlayed', '1', '+set', 'r_mode', '-1', '+set', 'r_customwidth', String(S.width), '+set', 'r_customheight', String(S.height), '+set', 'com_maxfps', String(S.fps), '+set', 'developer', '1', '+set', 'con_miniconlines', S.tech ? '5' : '0', '+set', 'con_minicontime', S.tech ? '4' : '0', '+set', 'fe_cheats', '1', '+set', 'sv_cheats', '1', '+set', 'monkeytoy', '0', '+set', 'logfile', '2', ...(mod === 'Main' ? [] : ['+set', 'fs_game', mod]), ...extra, '+devmap', map]
  mend(S.game, mod)
  play = spawn(path.join(S.game, 'CoDSP.exe'), args, { cwd: S.game }); const me = play; send('play', true); me.on('exit', () => send('play', false)); if (me.pid) try { os.setPriority(me.pid, os.constants.priority.PRIORITY_NORMAL) /* this process is a quiet one, the game is not */ } catch { /* it runs all the same */ } let out = false; me.on('exit', () => out = true); me.on('error', () => out = true); const t0 = Date.now()
  const text = () => { try { return fs.readFileSync(log, 'latin1') } catch { return '' } }
  if (!until) { return text }
  while (!out && Date.now() - t0 < limit * 1000 && !sig?.aborted) { await wait(500); if (until.test(text())) { await wait(1500); break } }
  if (!out) me.kill(); await wait(600); fs.rmSync(path.join(S.game, '__CoDSP'), { force: true }); return text
}
/** script errors in the game log, with the place in the generated script */
const scriptErrors = (t: string) => { const o: string[] = [], L = t.split(/\r?\n/); L.forEach((l, i) => { if (!/^\s*cvar set/.test(l) && /script (compile|runtime) error|unknown function|bad syntax|could not find|unknown sound alias|exceeded maximum|Hunk_Alloc failed/i.test(l)) o.push(L.slice(i, i + 4).join(' ').trim().slice(0, 300)) }); return [...new Set(o)].slice(0, 8) }

async function open(p: Project) { const text = await startGame(p.map, modOf(p), []); play!.on('exit', () => { const t = text(); send('played', { errors: scriptErrors(t), events: [...new Set([...t.matchAll(/FE EVENT (\w+)/g)].map(m => m[1]))] }) }) }
/** starts the map as it was built last, nothing is built or written */
async function again(p: Project): Promise<'ok' | 'none' | 'busy'> { p = { ...p, map: p.whole ? p.base! : mapName(p.map || p.title) }; if (cur || (await running()).length) return 'busy'; if (!readJ<any>(P('build', (p.whole ? 'fe_w_' : '') + p.map + '.json'), {}).paths || !fs.existsSync(path.join(mapsDir(p, S.game), p.map + '.bsp'))) return 'none'; await open(p); return 'ok' }
const stateFile = (p: Project) => P('build', (p.whole ? 'fe_w_' : '') + p.map + '.json')
/** what a build is made of: the project, the place to start from, the user's own files, this program and the game */
const madeOf = (p: Project, from = '') => readyKey(p, [from, C.version, stampOf(process.execPath), S.game, ...['sounds', 'pics', 'models'].map(d => stampDir(path.dirname(P(d, 'x'))))])
/** the files a build leaves in the game */
function leftFiles(p: Project) { const mod = path.join(S.game, modOf(p)), maps = mapsDir(p, S.game), list = path.join(mod, 'fe_files.txt'); return [path.join(maps, p.map + '.bsp'), path.join(mod, `zzz_${p.whole ? tableName(p) : p.map}.pk3`), ...(p.whole && fs.existsSync(list) ? fs.readFileSync(list, 'latin1').split('\n').filter(Boolean).map(n => path.join(mod, n)) : [path.join(maps, p.map + '.gsc')])] }
/** nothing changed since the last build: the game opens at once, nothing is built or written */
async function direct(p: Project, o: { quality: 'fast' | 'full'; from?: string }): Promise<'ok' | 'none' | 'busy'> {
  p = { ...p, map: p.whole ? p.base! : mapName(p.map || p.title) }; if (cur) return 'busy'; if (p.guest || p.place === 'orig') return 'none'
  const old = readJ<any>(stateFile(p), {}), run = path.join(mapsDir(p, S.game), '_fe.gsc'); if (!old.paths || !isReady(old.ready, madeOf(p, o.from), o.quality)) return 'none'
  try { if (!fs.readFileSync(run).equals(fs.readFileSync(dirs().runtime))) return 'none' } catch { return 'none' }
  if ((await running()).length) return 'busy'; await open(p); return 'ok'
}
/** what the finished map depends on */
const builtKey = (p: Project, b: Built, quality: string) => createHash('sha1').update(b.map + JSON.stringify(b.keep ?? '') + (p.base ? JSON.stringify(b.ents.map(e => e.k)) + JSON.stringify(b.cuts ?? '') + p.base + JSON.stringify([p.env.relit ?? 0, cutTints(p.objs, cutBox)]) : '') + JSON.stringify(b.tints ?? 0) + quality).digest('hex')
async function doBuild(p: Project, o: { quality: 'fast' | 'full'; play: boolean; from?: string; paths?: boolean; trace?: boolean }) {
  if (cur) throw new Error('busy'); const ac = cur = new AbortController(), t0 = Date.now(), step = (s: string, f: number, t = '') => send('build', { step: s, frac: f, line: t, sec: Math.round((Date.now() - t0) / 1000) })
  try {
    if (!useGuest(p.guest?.id)) return { ok: false, step: 'guest' }
    const mine = p; p = { ...p, map: p.whole ? p.base! : mapName(p.map || p.title) }; step('write', .02); let b: Built = writeSources(p, G(), dirs(), { trace: o.trace, from: o.from }), iss = check(p, G(), b); if (iss.some(i => i.lv === 'error')) return { ok: false, step: 'check', issues: iss }
    const kf = stateFile(p), old = readJ<any>(kf, {}), parts = (q: string) => p.base ? null : buildKeys(b.ents, q + (p.env.shq ?? ''))
    // a map that stands in final quality keeps it as long as its walls and lights are the same
    if (o.quality === 'fast' && old.key && (old.key === builtKey(p, b, 'full') || !!old.part && old.part.geo === parts('full')?.geo)) o = { ...o, quality: 'full' }
    const part = parts(o.quality), tg = toolGame(), key = builtKey(p, b, o.quality), bsp = path.join(mapsDir(p, S.game), p.map + '.bsp'); let r: any = old.r, did: L[] = old.did ?? [], thin: number = old.thin ?? 0, ease: (Eased & { n: number }) | null = old.ease ?? null; const size = b.map.length; let how = 'all'
    let same = old.key === key && fs.existsSync(bsp); if (same) how = old.paths ? 'none' : 'paths'
    // walls and light are finished: when the path step is broken off, only that step comes again
    const half = () => fs.writeFileSync(kf, JSON.stringify({ key, r, did, thin, ease, part, paths: false }))
    const lean = (n: number) => { b = writeSources(p, G(), dirs(), { trace: o.trace, from: o.from, lean: LEAN[n] }) }
    if (same && thin) lean(thin)
    // walls, light and models are as they were: only the points inside the finished map are exchanged
    if (!same && part && old.part?.geo === part.geo && fs.existsSync(bsp)) { if (thin) lean(thin); const fresh = !old.paths || old.part.nodes !== part.nodes, q = swapEnts(fs.readFileSync(bsp), b.ents, fresh); if (q) { fs.rmSync(kf, { force: true }); fs.writeFileSync(bsp, q); same = true; how = fresh ? 'paths' : 'points'; old.paths = !fresh; if (fresh) half(); else fs.writeFileSync(kf, JSON.stringify({ key, r, did, thin, ease, part, paths: true })) } }
    if (!same) { fs.rmSync(kf, { force: true }); const spots: V3[] = []; const q = await withCure(async t => { thin = t.lean; if (t.lean || t.net < 1 || t.faint > 4 || t.bury) { step('write', .02); b = writeSources(p, G(), dirs(), { trace: o.trace, from: o.from, lean: LEAN[t.lean], net: t.net, faint: t.faint, bury: t.bury }) } b.spots = spots; if (t.over && b.stats.drawn > FULL) throw new BuildError('bsp', 'MAX_WINDINGS_PER_CELL'); return await (p.base ? (...a: Parameters<typeof compileMap>) => compileBase(a[0], a[1], G(), a[2], a[3], a[4], a[5]) : compileMap)(p, b, { ...dirs(), game: tg, tools: path.join(tg, 'Tools/bin') }, t.soft ? 'fast' : o.quality, (s, l, f) => step(s, f, l), ac.signal) }, e => !ac.signal.aborted && e instanceof BuildError ? e.step : null, () => step('mend', .02), ease && size > ease.n * .98 ? ease : null); r = q.r; did = q.did; ease = did.length ? { t: q.t, did, n: size } : null; if (ac.signal.aborted) return { ok: false, step: 'cancel' }; half() }
    if (p.whole && !b.stats.nodes && !p.guest?.bare && !b.cuts?.out.length && !b.cuts?.put.length) fs.writeFileSync(kf, JSON.stringify({ key, r, did, thin, ease, paths: true })) // the path points of the original are already connected
    else if (!same || !old.paths) {
      step('paths', .82); for (let i = 0; (await running()).includes('CoDSP.exe'); i++) { step('waitgame', .82); await wait(3000); if (ac.signal.aborted) return { ok: false, step: 'cancel' } }
      let tx = '', ok = false, out = 0; for (let i = 0; i < 4; i++) { tx = (await startGame(p.map, modOf(p), ['+set', 'g_connectpaths', '2', '+set', 's_volume', '0'], /Saving paths done|script (compile|runtime) error|^ERROR:/im, 150, ac.signal))(); ok = /Saving paths done/.test(tx); if (ac.signal.aborted) return { ok: false, step: 'cancel' }; const n = i < 3 ? dropNodes(bsp, badNodes(tx, !p.base)) : 0; out += n; if (!n) break; step('paths', .86 + i * .04) }
      if (!ok) return { ok: false, step: 'paths', errors: scriptErrors(tx), log: tx.slice(-1500) }
      r = { ...r, dropped: out, solid: (tx.match(/in solid/g) ?? []).length, alone: (tx.match(/no connections/g) ?? []).length }; fs.writeFileSync(kf, JSON.stringify({ key, r, did, thin, ease, part, paths: true }))
    }
    let put = ''; if (p.whole && !p.guest && p.place === 'orig') { step('place', .98); try { placeOrig(p, b, dirs()); put = 'ok' } catch { put = 'locked' } }
    if (!o.trace && !ac.signal.aborted) { const st = readJ<any>(kf, {}); if (st.paths) fs.writeFileSync(kf, JSON.stringify({ ...st, ready: makeReady(madeOf({ ...mine, map: p.map }, o.from), o.quality, leftFiles(p)) })) }
    step('done', 1); if (o.play) await open(p)
    return { ok: true, put, how, r, did, stats: b.stats, issues: iss, sec: Math.round((Date.now() - t0) / 1000) }
  } catch (e: any) { return { ok: false, step: ac.signal.aborted ? 'cancel' : e instanceof BuildError ? e.step : 'other', log: String(e?.message ?? e), ...(e instanceof BuildError ? { cure: cureOf(e.step, e.message) } : {}) } } finally { cur = null }
}
/** is the map in the game the one this project makes? */
function fresh(p: Project): '' | 'none' | 'old' | 'fast' | 'full' {
  if (p.base) return ''; const old = readJ<any>(P('build', p.map + '.json'), {}); if (!old.paths || !fs.existsSync(path.join(mapsDir(p, S.game), p.map + '.bsp'))) return 'none'
  try { const b = build(p, G()); return (['fast', 'full'] as const).find(q => builtKey(p, b, q) === old.key) ?? 'old' } catch { return 'old' }
}
function packAll(k: Pack, now?: { f: string; p: Project }) {
  const L = packMaps(k, now), Q = linked(k, L); if (k.ready) Q.forEach((p, i) => { const s = fresh({ ...L[i].p, map: p.map }); if (s === 'none' || s === 'old') throw new PackError(s === 'none' ? 'nobuild' : 'stale', p.title || p.map); L[i].ready = readyPk3(p, G(), dirs()); if (L[i].ready!.length > 7e7) throw new PackError('large', p.title || p.map) })
  return packFiles(k, L, G(), dirs(), S.lang === 'tr')
}
/** RGBA to the BGRA order of the system, without holes */
const swap = (d: Uint8Array) => { const o = new Uint8Array(d.length); for (let i = 0; i < d.length; i += 4) { o[i] = d[i + 2]; o[i + 1] = d[i + 1]; o[i + 2] = d[i]; o[i + 3] = 255 } return o }
/** half size until 512, box filter */
function shrink(p: { w: number; h: number; data: Uint8Array }) { let { w, h, data } = p; while (w > 512 || h > 512) { const W = Math.max(1, w >> 1), Q = Math.max(1, h >> 1), d = new Uint8Array(W * Q * 4); for (let y = 0; y < Q; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 4; c++) { const a = (y * 2 * w + x * 2) * 4 + c; d[(y * W + x) * 4 + c] = (data[a] + data[a + 4] + data[a + w * 4] + data[a + w * 4 + 4]) >> 2 } w = W; h = Q; data = d } return { pw: w, ph: h, data } }
export const J: Record<string, (...a: any[]) => any> = {
  guestLook: (f: string) => { try { return lookInto(f) } catch (e: any) { return { why: e?.why ?? 'read' } } },
  ownLook: (f: string) => { try { const s = openSrc(f); try { return { file: f, L: offers(s, G().fs) } } finally { s.close() } } catch { return { file: f, L: [], why: 'read' } } },
  ownAdd: (f: string, names: string[]) => { const s = openSrc(f), out: string[] = []; try { for (const n of names) { const q = packModel(s, G().fs, n); if (!q) continue; const at = P('models', q.name + '.pk3'); if (!fs.existsSync(at)) fs.writeFileSync(at, q.data); G().addOwn([at]); out.push(q.name) } } finally { s.close() } return out },
  guestOpen: takeGuest,
  /** gives the name of the package that is open now */
  guestUse: (id: string) => useGuest(id),
  guestScripts: () => guest ? (v => { try { return v.list('maps/', '.gsc') } finally { v.close() } })(Vfs.of(guest)) : [],
  importWhole: (m: string) => (useGuest(''), importWhole(G(), m)),
  scripts: () => G().fs.list('', '.gsc'),
  texts: () => gameTexts(G().fs).all,
  script: (n: string) => G().text(n),
  /** the pages shown last, with other light on some pieces */
  baseTint: (m: string, T: Tint[]) => { const b = lit0?.m === m ? lit0.b : G().bsp(m); return lightPages(T.length ? new Bsp(tintMap(new Uint8Array(b.v.buffer, b.v.byteOffset, b.v.byteLength), T)) : b) },
  baseLight: (m: string) => lightOf(G().bsp(m).ents[0] ?? {}),
  /** the lit pages of a ready map with another light, for looking at them in the editor; null: stopped */
  relit: async (m: string, r: unknown) => { const want = relitOf(r); lit0 = null; if (!want) return lightPages(G().bsp(m)); if (cur) return null; const ac = cur = new AbortController(), tg = toolGame(); try { const b = await litBase(G(), m, want, { ...dirs(), game: tg, tools: path.join(tg, 'Tools/bin') }, (s, l, f) => send('relit', f), ac.signal); if (b) lit0 = { m, b }; return b && lightPages(b) } catch (e) { if (!ac.signal.aborted) fs.writeFileSync(P('light', 'error.txt'), String((e as Error).stack ?? e)); return null } finally { if (cur === ac) cur = null } },
  importBase: (m: string, men: boolean) => (useGuest(''), 0) || importBase(G(), m, { men }),
  cutFind: (m: string, at: [number, number, number], all: boolean) => findPiece(G().bsp(m), at, all),
  cutMesh: (m: string, d: any) => meshes(G().bsp(m), 0, 2048, { box: cutBox(d), earth: d.earth, at: d.c }),
  cutLay: (m: string, C: any) => layMeshes(G().bsp(m), C),
  cutLook: (m: string, d: any) => lookOf(G().bsp(m), cutBox(d), d.earth),
  baseMesh: (m: string) => { const b = G().bsp(m); return { world: meshes(b, 0), light: lightPages(b), nodes: b.ents.filter(e => /^node_/.test(e.classname) && e.origin).map(e => { const o = e.origin.split(' ').map(Number); return [o[0], o[1], o[2] - 24] }) } },
  sky: (sh: string) => G().sky(sh),
  basePart: (m: string, n: number) => meshes(G().bsp(m), n, 0),
  levelshot: (m: string) => { const p = G().pixels('levelshots/' + m); if (!p) return null; if ('jpg' in p) return { jpg: p.jpg }; const s = shrink(p as any); return { bmp: swap(s.data), width: s.pw, height: s.ph } },
  index: () => G().index(),
  model: (n: string, lod = 0) => { try { return G().load(n, lod) } catch { return null } },
  tex: (n: string) => { const s = G(), p = s.pixels(n); if (!p) return null; const [w, h] = s.size(n); return 'jpg' in p ? { jpg: p.jpg, w, h, alpha: p.alpha, two: p.two } : { ...shrink(p as any), w, h, alpha: p.alpha, two: p.two } },
  anim: (n: string) => { const b = G().fs.read('xanim/' + n); try { return b && parseXAnim(b) } catch { return null } },
  windows: (id: string) => G().windows(id),
  stock: (id: string) => stockOf(G(), id),
  building: (key: string) => { const [id, only] = key.split('|'), p = G().piece(id), b = G().building(id), out = only && b ? outsideOf(G(), id) : null; return p && b ? { batches: toBatches((out?.prims ?? b.prims).concat(p.ents.flatMap(e => e.prims))), box: b.box, models: p.ents.filter(e => e.k.classname === 'misc_model' && (!out || out.sees(((q: number[]) => [q[0], q[1], q[2] + 12] as [number, number, number])(e.k.origin.split(' ').map(Number))))).map(e => ({ m: e.k.model.replace(/^xmodel\//, ''), o: e.k.origin.split(' ').map(Number), a: e.k.angles.split(' ').map(Number), s: +(e.k.modelscale ?? 1) })), nodes: p.nodes.map(n => n.o), covers: G().floored(id), doors: p.ents.filter(e => e.k.targetname === 'fe_stockdoor').length, doorAt: p.ents.filter(e => e.k.targetname === 'fe_stockdoor').map(e => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const q of toBatches(e.prims)) for (let i = 0; i < q.pos.length; i++) { b[i % 3] = Math.min(b[i % 3], q.pos[i]); b[3 + i % 3] = Math.max(b[3 + i % 3], q.pos[i]) } const O = e.prims.flatMap(q => q instanceof Brush && q.faces.some(f => f.sh === 'common/origin') ? q.verts() : []); return O.length ? [...b, O.reduce((s, v) => s + v[0], 0) / O.length, O.reduce((s, v) => s + v[1], 0) / O.length] : b }) } : null },
  sound: (n: string) => { if (n.startsWith('wav:')) { const f = P('sounds', path.basename(n.slice(4))); return fs.existsSync(f) ? fs.readFileSync(f) : null } const r = G().alias(n)?.[0]?.split(',')[2]; return r ? G().fs.read('sound/' + r) : null },
  missions: () => { const d = path.dirname(P('projects', 'x')); return [...new Set([...fs.readdirSync(d).filter(n => n.endsWith('.femap')).map(n => path.join(d, n)), ...S.recent])].flatMap(f => { const p = fs.existsSync(f) ? readJ<any>(f, null) : null; if (!p || p.format !== 1 || p.whole) return []; const map = mapName(p.map || p.title); return [{ f, title: String(p.title || map), map, base: !!p.base, next: String(p.start?.end?.next ?? ''), built: ['.bsp'].every(x => fs.existsSync(path.join(S.game, 'Main', 'maps', map + x))) || fs.existsSync(path.join(S.game, 'Main', `zzz_${map}.pk3`)), at: fs.statSync(f).mtimeMs }] }).sort((a, b) => b.at - a.at).filter((q, i, l) => l.findIndex(z => z.map === q.map) === i) },
  library: () => { const d = path.dirname(P('projects', 'x')); return [...new Set([...S.recent, ...(fs.existsSync(d) ? fs.readdirSync(d).filter(n => n.endsWith('.femap')).map(n => path.join(d, n)) : [])])].flatMap(f => { try { return [{ f, at: fs.statSync(f).mtimeMs }] } catch { return [] } }).sort((a, b) => b.at - a.at).slice(0, 30).flatMap(({ f, at }) => { const p = readJ<any>(f, null); if (!p || p.format !== 1) return []; const c = coverOf(f); return [{ f, at, title: String(p.title || path.basename(f, '.femap')), s: sketch(p), pic: fs.existsSync(c) ? 'data:image/jpeg;base64,' + fs.readFileSync(c).toString('base64') : '' }] }) },
  samples: () => { try { return fs.readdirSync(path.join(res, 'samples')).filter(f => f.endsWith('.femap')).map(f => ({ f: path.join(res, 'samples', f), ...(p => ({ p: p.title, s: sketch(p) }))(readJ<any>(path.join(res, 'samples', f), {})) })) } catch { return [] } },
  check: (p: Project) => { try { return check(p, G(), build(p, G())) } catch (e) { return [{ lv: 'error', m: [String(e), String(e)] }] } finally { hold?.save() } },
  build: (p: Project, o: Parameters<typeof doBuild>[1]) => doBuild(p, o).finally(() => hold?.save()), again, direct,
  /** how far each mission of a pack is built */
  packLook: (v: any, now?: { f: string; p: Project }) => { const k = readPack(v); return !k ? [] : k.maps.map(f => { const p = now && now.f === f ? now.p : readJ<Project | null>(f, null); return p ? fresh({ ...p, map: mapName(p.map || p.title) }) : 'gone' }) },
  /** the finished files at the chosen place */
  exportTo: (p: Project, kind: 'pk3' | 'map', f: string) => { const b = build(p, G()); if (kind === 'map') fs.writeFileSync(f, b.map, 'latin1'); else { if (!fs.existsSync(path.join(mapsDir(p, S.game), p.map + '.bsp'))) return 'nobuild'; exportPk3(p, b, G(), dirs(), f) } return f },
  /** the files of a mission or a pack, ready to be sent */
  repoFiles: (p: Project) => repoFiles(p, G(), dirs(), S.lang === 'tr'),
  packAll: (k: Pack, now?: { f: string; p: Project }) => { try { return { f: packAll(k, now) } } catch (e) { if (e instanceof PackError) return { bad: { error: e.code, more: e.what } }; throw e } finally { hold?.save() } },
}
