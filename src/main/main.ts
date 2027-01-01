import { Brush } from '../core/mapfile.ts'
import { outsideOf } from '../core/shutoff.ts'
import { gameTexts } from '../core/strings.ts'
import { RELEASES, Updater } from './update.ts'
import { badNodes, dropNodes } from '../core/repair.ts'
import { stockOf } from '../core/posts.ts'
import { app, BrowserWindow, dialog, ipcMain, Menu, nativeImage, safeStorage, shell } from 'electron'
import { GhError, GitHub } from './github.ts'
import { repoFiles } from '../core/repofiles.ts'
import { PackError, linked, packFiles } from '../core/pack.ts'
import type { PackMap } from '../core/pack.ts'
import { chained, nextIn, readPack } from '../core/packlist.ts'
import type { Pack } from '../core/packlist.ts'
import { repoSlug } from '../core/slug.ts'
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
import { LEAN, cureOf, withCure } from '../core/cure.ts'
import { buildKeys, swapEnts } from '../core/swap.ts'
import { cutBox, findPiece, lookOf } from '../core/cut.ts'
import { lightOf, relitOf } from '../core/lightset.ts'
import { Bsp } from '../core/bsp.ts'
import { cutTints, tintMap } from '../core/tint.ts'
import type { Tint } from '../core/tint.ts'
import { BuildError, compileBase, compileMap, litBase, exportPk3, readyPk3, mapsDir, modOf, placed, placeFile, placeOrig, writeSources } from '../core/pipeline.ts'
import type { L, Project } from '../core/schema.ts'
import { isReady, makeReady, readyKey, stampDir, stampOf } from '../core/asbuilt.ts'
import { readKept } from '../core/planedit.ts'
import { readRoom } from '../core/roomkeep.ts'
import { MODDB, MODDB_MD5, checkGame, findGames, installTools } from './tools.ts'
import { createHash } from 'node:crypto'
import { sketch } from '../core/sketch.ts'
import { Mcp, newKey } from './mcp.ts'

const packed = app.isPackaged, res = packed ? process.resourcesPath : path.join(__dirname, '..')
const data = process.env.FE_DATA ?? (packed ? path.join(path.dirname(process.execPath), 'data') : path.join(__dirname, '../../_gecici/fe/data'))
let home = data; try { fs.mkdirSync(home, { recursive: true }); fs.accessSync(home, fs.constants.W_OK) } catch { home = path.join(app.getPath('documents'), 'Frontline Editor'); fs.mkdirSync(home, { recursive: true }) }
app.setPath('userData', path.join(home, 'profile')); app.setPath('sessionData', path.join(home, 'profile')); app.setPath('crashDumps', path.join(home, 'profile', 'dumps'))
const P = (...a: string[]) => { const f = path.join(home, ...a); fs.mkdirSync(path.dirname(f), { recursive: true }); return f }
const readJ = <T,>(f: string, d: T): T => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return d } }
/** a house the user made, kept as an own file; gives its name on disk */
const keepHouse = (h: { id?: string; name: string; d: any }): string => { const k = readKept(h); if (!k) return ''; const id = h.id && /^[\w-]+$/.test(h.id) ? h.id : mapName(k.name) + '-' + Date.now().toString(36); try { saveSafe(P('houses', id + '.fehouse'), JSON.stringify({ format: 'fehouse', v: 1, at: Date.now(), ...k })); return id } catch { return '' } }
/** the picture of a mission for the start screen */
const coverOf = (f: string) => P('covers', createHash('sha1').update(path.resolve(f).toLowerCase()).digest('hex').slice(0, 20) + '.jpg')
const saveSafe = (f: string, s: string) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.tmp', s); if (fs.existsSync(f)) fs.copyFileSync(f, f + '.bak'); fs.renameSync(f + '.tmp', f) }
interface Settings { lang: 'tr' | 'en'; game: string; recent: string[]; width: number; height: number; fps: number; hints: boolean; done: boolean; /** lines of the game for developers at the top left */ tech?: boolean; /** every setting is shown */ expert?: boolean; /** false: only looks for a new version when asked */ autoUpdate?: boolean; /** a helper with artificial intelligence may connect (mcp.ts) */ ai?: boolean }
/** the language chosen in the installer */
const firstLang = (): 'tr' | 'en' => { try { return fs.readFileSync(path.join(path.dirname(process.execPath), 'lang.txt'), 'utf8').trim() === 'en' ? 'en' : 'tr' } catch { return 'tr' } }
let S: Settings = { lang: firstLang(), game: '', recent: [], width: 1920, height: 1080, fps: 125, hints: true, done: false, ...readJ(P('settings.json'), {}) }
const up = new Updater(P('update', 'x').slice(0, -2), s => { if (win) send('update', s) }, !app.isPackaged && process.env.FE_UPDATE_API ? { api: process.env.FE_UPDATE_API, now: process.env.FE_NOW ?? app.getVersion() } : undefined); let gone = false
const saveS = () => saveSafe(P('settings.json'), JSON.stringify(S, null, 1))
let game: Game | null = null, win: BrowserWindow, cur: AbortController | null = null, play: ChildProcess | null = null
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
const send = (ch: string, d: any) => { if (!win.isDestroyed()) win.webContents.send(ch, d) }

/** The build tools look for a folder called "Call of Duty" in the path. */
function toolGame() { if (/[\\/]call of duty([\\/]|$)/i.test(S.game)) return S.game; const j = P('link', 'Call of Duty'); try { fs.rmdirSync(j) } catch { /* not there */ } fs.symlinkSync(S.game, j, 'junction'); return j }
const running = () => new Promise<string[]>(r => { const c = spawn('tasklist', ['/fo', 'csv', '/nh'], { windowsHide: true }); let o = ''; c.stdout.on('data', d => o += d); c.on('close', () => r(['CoDSP.exe', 'q3map.exe', 'flare.exe', 'CoDMP.exe'].filter(n => o.toLowerCase().includes(`"${n.toLowerCase()}"`)))); c.on('error', () => r([])) })
const wait = (ms: number) => new Promise(r => setTimeout(r, ms))
/** starts the game, returns when it ends, when the pattern was seen in its log, or after the time limit */
async function startGame(map: string, mod: string, extra: string[], until?: RegExp, limit = 120, sig?: AbortSignal) {
  const log = path.join(S.game, mod, 'console.log'); for (const f of [log, path.join(S.game, '__CoDSP')]) fs.rmSync(f, { force: true })
  const args = ['+set', 'com_introPlayed', '1', '+set', 'r_mode', '-1', '+set', 'r_customwidth', String(S.width), '+set', 'r_customheight', String(S.height), '+set', 'com_maxfps', String(S.fps), '+set', 'developer', '1', '+set', 'con_miniconlines', S.tech ? '5' : '0', '+set', 'con_minicontime', S.tech ? '4' : '0', '+set', 'fe_cheats', '1', '+set', 'sv_cheats', '1', '+set', 'monkeytoy', '0', '+set', 'logfile', '2', ...(mod === 'Main' ? [] : ['+set', 'fs_game', mod]), ...extra, '+devmap', map]
  mend(S.game, mod)
  play = spawn(path.join(S.game, 'CoDSP.exe'), args, { cwd: S.game }); const me = play; let out = false; me.on('exit', () => out = true); me.on('error', () => out = true); const t0 = Date.now()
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
const madeOf = (p: Project, from = '') => readyKey(p, [from, app.getVersion(), stampOf(process.execPath), S.game, ...['sounds', 'pics', 'models'].map(d => stampDir(path.dirname(P(d, 'x'))))])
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
    const part = parts(o.quality), tg = toolGame(), key = builtKey(p, b, o.quality), bsp = path.join(mapsDir(p, S.game), p.map + '.bsp'); let r: any = old.r, did: L[] = old.did ?? [], thin: number = old.thin ?? 0, how = 'all'
    let same = old.key === key && fs.existsSync(bsp); if (same) how = old.paths ? 'none' : 'paths'
    // walls and light are finished: when the path step is broken off, only that step comes again
    const half = () => fs.writeFileSync(kf, JSON.stringify({ key, r, did, thin, part, paths: false }))
    const lean = (n: number) => { b = writeSources(p, G(), dirs(), { trace: o.trace, from: o.from, lean: LEAN[n] }) }
    if (same && thin) lean(thin)
    // walls, light and models are as they were: only the points inside the finished map are exchanged
    if (!same && part && old.part?.geo === part.geo && fs.existsSync(bsp)) { if (thin) lean(thin); const fresh = !old.paths || old.part.nodes !== part.nodes, q = swapEnts(fs.readFileSync(bsp), b.ents, fresh); if (q) { fs.rmSync(kf, { force: true }); fs.writeFileSync(bsp, q); same = true; how = fresh ? 'paths' : 'points'; old.paths = !fresh; if (fresh) half(); else fs.writeFileSync(kf, JSON.stringify({ key, r, did, thin, part, paths: true })) } }
    if (!same) { fs.rmSync(kf, { force: true }); const q = await withCure(async t => { thin = t.lean; if (t.lean || t.net < 1 || t.faint > 4) { step('write', .02); b = writeSources(p, G(), dirs(), { trace: o.trace, from: o.from, lean: LEAN[t.lean], net: t.net, faint: t.faint }) } return await (p.base ? (...a: Parameters<typeof compileMap>) => compileBase(a[0], a[1], G(), a[2], a[3], a[4], a[5]) : compileMap)(p, b, { ...dirs(), game: tg, tools: path.join(tg, 'Tools/bin') }, t.soft ? 'fast' : o.quality, (s, l, f) => step(s, f, l), ac.signal) }, e => !ac.signal.aborted && e instanceof BuildError ? e.step : null, () => step('mend', .02)); r = q.r; did = q.did; if (ac.signal.aborted) return { ok: false, step: 'cancel' }; half() }
    if (p.whole && !b.stats.nodes && !p.guest?.bare && !b.cuts?.out.length && !b.cuts?.put.length) fs.writeFileSync(kf, JSON.stringify({ key, r, did, thin, paths: true })) // the path points of the original are already connected
    else if (!same || !old.paths) {
      step('paths', .82); for (let i = 0; (await running()).includes('CoDSP.exe'); i++) { step('waitgame', .82); await wait(3000); if (ac.signal.aborted) return { ok: false, step: 'cancel' } }
      let tx = '', ok = false, out = 0; for (let i = 0; i < 4; i++) { tx = (await startGame(p.map, modOf(p), ['+set', 'g_connectpaths', '2', '+set', 's_volume', '0'], /Saving paths done|script (compile|runtime) error|^ERROR:/im, 150, ac.signal))(); ok = /Saving paths done/.test(tx); if (ac.signal.aborted) return { ok: false, step: 'cancel' }; const n = i < 3 ? dropNodes(bsp, badNodes(tx, !p.base)) : 0; out += n; if (!n) break; step('paths', .86 + i * .04) }
      if (!ok) return { ok: false, step: 'paths', errors: scriptErrors(tx), log: tx.slice(-1500) }
      r = { ...r, dropped: out, solid: (tx.match(/in solid/g) ?? []).length, alone: (tx.match(/no connections/g) ?? []).length }; fs.writeFileSync(kf, JSON.stringify({ key, r, did, thin, part, paths: true }))
    }
    let put = ''; if (p.whole && !p.guest && p.place === 'orig') { step('place', .98); try { placeOrig(p, b, dirs()); put = 'ok' } catch { put = 'locked' } }
    if (!o.trace && !ac.signal.aborted) { const st = readJ<any>(kf, {}); if (st.paths) fs.writeFileSync(kf, JSON.stringify({ ...st, ready: makeReady(madeOf({ ...mine, map: p.map }, o.from), o.quality, leftFiles(p)) })) }
    step('done', 1); if (o.play) await open(p)
    return { ok: true, put, how, r, did, stats: b.stats, issues: iss, sec: Math.round((Date.now() - t0) / 1000) }
  } catch (e: any) { return { ok: false, step: ac.signal.aborted ? 'cancel' : e instanceof BuildError ? e.step : 'other', log: String(e?.message ?? e), ...(e instanceof BuildError ? { cure: cureOf(e.step, e.message) } : {}) } } finally { cur = null }
}
up.clean()
const auto = () => S.autoUpdate !== false && (up.st.can && (packed || !!up.test))
/** the installer closes the program: never while a map is built or the game runs */
const upRun = (again: boolean) => { if (gone || cur || play && play.exitCode === null && !play.killed) return false; saveS(); gone = up.run(again); if (gone && again && !up.test) setTimeout(() => app.exit(0), 300); return gone }
// ---- GitHub: the key is encrypted by Windows, never part of the settings, never written to a log
let ghKey = ''
const ghFile = () => P('github.key'), ghApi = /^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.FE_GH_API ?? '') ? process.env.FE_GH_API : undefined
const ghLoad = () => { if (!ghKey) try { ghKey = safeStorage.decryptString(fs.readFileSync(ghFile())) } catch { /* none yet */ } return ghKey }
const ghFail = (e: unknown) => e instanceof GhError ? { error: e.code, more: e.code === 'answer' || e.code === 'right' ? e.message : '' } : { error: (e as Error)?.message === 'base' ? 'base' : 'other', more: String((e as Error)?.message ?? e).slice(0, 200) }
/** the login window of Git for Windows: GitHub in the browser, no key to copy */
const ghAccount = () => new Promise<string>((ok, no) => {
  const c = spawn('git', ['-c', 'credential.interactive=true', 'credential', 'fill'], { windowsHide: true, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'auto' } }), end = setTimeout(() => c.kill(), 300000); let o = ''; c.stdout.on('data', d => o += d); c.stdin.on('error', () => { })
  c.on('error', () => { clearTimeout(end); no(new GhError('nogit')) }); c.on('close', () => { clearTimeout(end); const k = o.match(/^password=(.+)$/m)?.[1]?.trim(); k ? ok(k) : no(new GhError('cancel')) }); c.stdin.end('protocol=https\nhost=github.com\n\n')
})
/** the door for a helper with artificial intelligence. Its key and port stand in the data folder; the work itself is done by the interface, like that of a hand */
const aiFile = () => P('ai.json'), aiJobs = new Map<number, (r: any) => void>(); let aiN = 0, aiSaid = ''
const aiKey = (anew = false): string => { let k = String(readJ<any>(aiFile(), {}).key ?? ''); if (anew || !/^[0-9a-f]{48}$/.test(k)) k = newKey(); return k }
const mcp = new Mcp((name, args) => new Promise(done => { if (!win || win.isDestroyed()) return done({ error: 'The window of the editor is closed.' }); const n = ++aiN, t = setTimeout(() => { aiJobs.delete(n); done({ error: 'The editor took too long. A window may be open in it; ask the user.' }) }, 90000); aiJobs.set(n, r => { clearTimeout(t); aiJobs.delete(n); done(r) }); send('ai', { n, name, args }) }), app.getVersion(), '')
mcp.onCall = () => send('aiSeen', mcp.last)
async function aiRun(anew = false) { aiSaid = ''; if (!S.ai) { mcp.stop(); return } const key = aiKey(anew); mcp.setKey(key); try { const port = await mcp.start(process.env.FE_AIPORT ? Number(process.env.FE_AIPORT) : undefined); saveSafe(aiFile(), JSON.stringify({ port, key })); fs.rmSync(aiFile() + '.bak', { force: true }) } catch { aiSaid = 'port' } }
/** what the user pastes into the helper */
const aiInfo = () => { const url = `http://127.0.0.1:${mcp.port}/mcp`, br = path.join(__dirname, 'bridge.cjs'); return { on: mcp.on, last: mcp.last, error: aiSaid, code: mcp.on ? `claude mcp add --transport http frontline ${url} --header "Authorization: Bearer ${aiKey()}"` : '', desktop: JSON.stringify({ mcpServers: { frontline: { command: process.execPath, args: [br, aiFile()], env: { ELECTRON_RUN_AS_NODE: '1' } } } }, null, 2), url } }
/** is the map in the game the one this project makes? */
function fresh(p: Project): '' | 'none' | 'old' | 'fast' | 'full' {
  if (p.base) return ''; const old = readJ<any>(P('build', p.map + '.json'), {}); if (!old.paths || !fs.existsSync(path.join(mapsDir(p, S.game), p.map + '.bsp'))) return 'none'
  try { const b = build(p, G()); return (['fast', 'full'] as const).find(q => builtKey(p, b, q) === old.key) ?? 'old' } catch { return 'old' }
}
/** the missions of a pack; the one that is open counts as it is on the screen */
function packMaps(k: Pack, now?: { f: string; p: Project }): PackMap[] { return k.maps.map(f => { const p = now && now.f === f ? now.p : readJ<Project | null>(f, null); if (!p) throw new PackError('gone', path.basename(f, '.femap')); return { p } }) }
function packAll(k: Pack, now?: { f: string; p: Project }) {
  const L = packMaps(k, now), Q = linked(k, L); if (k.ready) Q.forEach((p, i) => { const s = fresh({ ...L[i].p, map: p.map }); if (s === 'none' || s === 'old') throw new PackError(s === 'none' ? 'nobuild' : 'stale', p.title || p.map); L[i].ready = readyPk3(p, G(), dirs()); if (L[i].ready!.length > 7e7) throw new PackError('large', p.title || p.map) })
  return packFiles(k, L, G(), dirs(), S.lang === 'tr')
}
const packFail = (e: unknown) => e instanceof PackError ? { error: e.code, more: e.what } : ghFail(e)
/** into a new folder, or over what this program wrote there before */
function intoFolder(at: string, n: string, f: { path: string; data: Buffer }[]) { let dir = path.join(at, n); for (let i = 2; fs.existsSync(dir) && !fs.existsSync(path.join(dir, 'frontline.json')); i++) dir = path.join(at, `${n}-${i}`); for (const q of f) { const t = path.join(dir, q.path); fs.mkdirSync(path.dirname(t), { recursive: true }); fs.writeFileSync(t, q.data) } return path.join(dir, 'README.md') }
const H: Record<string, (...a: any[]) => any> = {
  aiInfo: () => aiInfo(), aiSet: async (on: boolean) => { S = { ...S, ai: !!on }; saveS(); await aiRun(); return aiInfo() }, /** the old key stops working at once */ aiNewKey: async () => { await aiRun(true); return aiInfo() }, aiDone: (n: number, r: any) => { aiJobs.get(n)?.(r) },
  ghWho: async () => { if (!ghLoad()) return { error: 'none' }; try { return { login: (await new GitHub(ghKey, ghApi).user()).login } } catch (e) { return ghFail(e) } },
  ghLogin: async (k: string) => { try { k = String(k || await ghAccount()).trim(); if (!/^[\w-]{20,300}$/.test(k)) throw new GhError('wrong'); const u = await new GitHub(k, ghApi).user(); ghKey = k; const safe = safeStorage.isEncryptionAvailable(); if (safe) fs.writeFileSync(ghFile(), safeStorage.encryptString(k)); return { login: u.login, loose: !safe } } catch (e) { return ghFail(e) } },
  ghLogout: () => { ghKey = ''; fs.rmSync(ghFile(), { force: true }); return true },
  ghSend: async (p: Project, o: { name: string; priv: boolean }) => { try { if (!ghLoad()) throw new GhError('login'); const f = repoFiles(p, G(), dirs(), S.lang === 'tr'); return await new GitHub(ghKey, ghApi).send(repoSlug(o.name), f, { priv: o.priv !== false, msg: `${p.title || p.map}: Frontline Editor`, about: `${p.title || p.map} - Call of Duty (2003)` }, (f, t) => send('gh', { f, t })) } catch (e) { return ghFail(e) } },
  /** the same files in a new folder of their own */
  ghFolder: async (p: Project, to = '') => { try { const f = repoFiles(p, G(), dirs(), S.lang === 'tr'), at = to || (await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] })).filePaths[0]; if (!at) return {}; const n = repoSlug(p.title || p.map || ''); return { dir: intoFolder(at, n, f) } } catch (e) { return ghFail(e) } },
  packs: () => { const d = path.dirname(P('packs', 'x')); return fs.readdirSync(d).filter(n => n.endsWith('.json')).flatMap(n => { const k = readPack(readJ(path.join(d, n), null)); return k ? [{ ...k, at: fs.statSync(path.join(d, n)).mtimeMs }] : [] }).sort((a, b) => b.at - a.at) },
  packSave: (v: any) => { const k = readPack(v); if (!k) return false; saveSafe(P('packs', k.id + '.json'), JSON.stringify(k)); return true },
  packDel: async (id: string) => { if (!/^[\w-]+$/.test(id)) return; for (const e of ['.json', '.json.bak']) { const f = P('packs', id + e); if (fs.existsSync(f)) await shell.trashItem(f) } },
  /** how far each mission of a pack is built */
  packLook: (v: any, now?: { f: string; p: Project }) => { const k = readPack(v); return !k ? [] : k.maps.map(f => { const p = now && now.f === f ? now.p : readJ<Project | null>(f, null); return p ? fresh({ ...p, map: mapName(p.map || p.title) }) : 'gone' }) },
  packSend: async (v: any, o: { name: string; priv: boolean }, now?: { f: string; p: Project }) => { try { if (!ghLoad()) throw new GhError('login'); const k = readPack(v)!, f = packAll(k, now); return await new GitHub(ghKey, ghApi).send(repoSlug(o.name), f, { priv: o.priv !== false, msg: `${k.title}: Frontline Editor`, about: `${k.title} - Call of Duty (2003)` }, (f, t) => send('gh', { f, t })) } catch (e) { return packFail(e) } },
  packFolder: async (v: any, now?: { f: string; p: Project }, to = '') => { try { const k = readPack(v)!, f = packAll(k, now), at = to || (await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] })).filePaths[0]; return at ? { dir: intoFolder(at, repoSlug(k.title), f) } : {} } catch (e) { return packFail(e) } },
  /** writes the order into the missions themselves, so that it also holds for playing here; the open one is changed by the window */
  packWrite: (v: any, now?: { f: string; p: Project }) => { try { const k = readPack(v)!, Q = linked(k, packMaps(k, now)), names = Q.map(q => q.map); k.maps.forEach((f, i) => { if (now?.f === f) return; const p = readJ<Project | null>(f, null)!; saveSafe(f, JSON.stringify(chained(p, nextIn(names, i, k.end), !!k.keep, names))) }); return { names } } catch (e) { return packFail(e) } },
  upState: () => up.st, upLook: () => up.look(), upLoad: () => up.load(), upRun: () => upRun(true), upPage: () => shell.openExternal(RELEASES),
  /** once at every start */
  upStart: async () => { if (!auto()) return up.st; const s = await up.look(); return s.s === 'found' && !s.tried ? up.load() : s },
  settings: (n?: Partial<Settings>) => { if (n) { S = { ...S, ...n }; saveS() } return S },
  checkGame: (d: string) => checkGame(d), findGames: () => findGames(),
  pickFolder: async () => (await dialog.showOpenDialog(win, { properties: ['openDirectory'] })).filePaths[0] ?? '',
  installTools: (src: string, g: string) => installTools(src, g),
  pickTools: async (g: string) => { const f = (await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'CoD Tools', extensions: ['zip', 'exe'] }] })).filePaths[0]; return f ? installTools(f, g) : null },
  /** the page is shown to the user; the download it starts is caught here */
  download: (g: string) => new Promise(done => {
    const w = new BrowserWindow({ width: 1100, height: 800, parent: win, autoHideMenuBar: true, title: 'ModDB', webPreferences: { partition: 'moddb', sandbox: true } }); let got = false
    w.webContents.setWindowOpenHandler(({ url }) => { if (/moddb\.com/.test(url)) w.loadURL(url); return { action: 'deny' } })
    w.webContents.session.on('will-download', (_e, it) => { const f = P('downloads', 'cod-tools.zip'); fs.rmSync(f, { force: true }); it.setSavePath(f); it.on('updated', () => send('download', { got: it.getReceivedBytes(), all: it.getTotalBytes() })); it.once('done', (_x, st) => { got = true; let r: any = { ok: false, state: st }; if (st === 'completed') try { r = { ...installTools(f, g), md5: createHash('md5').update(fs.readFileSync(f)).digest('hex') === MODDB_MD5 } } catch (x) { r = { ok: false, state: String(x) } } done(r); if (!w.isDestroyed()) w.close() }) })
    w.on('closed', () => { if (!got) done({ ok: false, state: 'closed' }) }); w.loadURL(MODDB)
  }),
  guestPick: async () => { const f = (await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'Call of Duty', extensions: ['bsp', 'map', 'pk3'] }] })).filePaths[0]; return f ? H.guestLook(f) : null }, guestLook: (f: string) => { try { return lookInto(f) } catch (e: any) { return { why: e?.why ?? 'read' } } },
  ownPick: async (dir: boolean) => { const f = (await dialog.showOpenDialog(win, dir ? { properties: ['openDirectory'] } : { properties: ['openFile'], filters: [{ name: 'Call of Duty', extensions: ['pk3'] }] })).filePaths[0]; return f ? H.ownLook(f) : null },
  ownLook: (f: string) => { try { const s = openSrc(f); try { return { file: f, L: offers(s, G().fs) } } finally { s.close() } } catch { return { file: f, L: [], why: 'read' } } },
  ownAdd: (f: string, names: string[]) => { const s = openSrc(f), out: string[] = []; try { for (const n of names) { const q = packModel(s, G().fs, n); if (!q) continue; const at = P('models', q.name + '.pk3'); if (!fs.existsSync(at)) fs.writeFileSync(at, q.data); G().addOwn([at]); out.push(q.name) } } finally { s.close() } return out },
  guestOpen: takeGuest, guestUse: (id: string) => useGuest(id), guestStop: () => cur?.abort(), guestScripts: () => guest ? (v => { try { return v.list('maps/', '.gsc') } finally { v.close() } })(Vfs.of(guest)) : [],
  importWhole: (m: string) => (useGuest(''), importWhole(G(), m)), scripts: () => G().fs.list('', '.gsc'), texts: () => gameTexts(G().fs).all, script: (n: string) => G().text(n),
  /** the pages shown last, with other light on some pieces */
  baseTint: (m: string, T: Tint[]) => { const b = lit0?.m === m ? lit0.b : G().bsp(m); return lightPages(T.length ? new Bsp(tintMap(new Uint8Array(b.v.buffer, b.v.byteOffset, b.v.byteLength), T)) : b) },
  baseLight: (m: string) => lightOf(G().bsp(m).ents[0] ?? {}),
  /** the lit pages of a ready map with another light, for looking at them in the editor; null: stopped */
  relit: async (m: string, r: unknown) => { const want = relitOf(r); lit0 = null; if (!want) return lightPages(G().bsp(m)); if (cur) return null; const ac = cur = new AbortController(), tg = toolGame(); try { const b = await litBase(G(), m, want, { ...dirs(), game: tg, tools: path.join(tg, 'Tools/bin') }, (s, l, f) => send('relit', f), ac.signal); if (b) lit0 = { m, b }; return b && lightPages(b) } catch (e) { if (!ac.signal.aborted) fs.writeFileSync(P('light', 'error.txt'), String((e as Error).stack ?? e)); return null } finally { if (cur === ac) cur = null } },
  importBase: (m: string, men: boolean) => (useGuest(''), 0) || importBase(G(), m, { men }), cutFind: (m: string, at: [number, number, number], all: boolean) => findPiece(G().bsp(m), at, all), cutMesh: (m: string, d: any) => meshes(G().bsp(m), 0, 2048, { box: cutBox(d), earth: d.earth, at: d.c }), cutLay: (m: string, C: any) => layMeshes(G().bsp(m), C), cutLook: (m: string, d: any) => lookOf(G().bsp(m), cutBox(d), d.earth), baseMesh: (m: string) => { const b = G().bsp(m); return { world: meshes(b, 0), light: lightPages(b), nodes: b.ents.filter(e => /^node_/.test(e.classname) && e.origin).map(e => { const o = e.origin.split(' ').map(Number); return [o[0], o[1], o[2] - 24] }) } }, sky: (sh: string) => G().sky(sh), basePart: (m: string, n: number) => meshes(G().bsp(m), n, 0),
  levelshot: (m: string) => { const p = G().pixels('levelshots/' + m); if (!p) return ''; if ('jpg' in p) return 'data:image/jpeg;base64,' + Buffer.from(p.jpg).toString('base64'); const s = shrink(p as any), b = nativeImage.createFromBitmap(Buffer.from(swap(s.data)), { width: s.pw, height: s.ph }); return b.toDataURL() },
  index: () => G().index(), model: (n: string, lod = 0) => { try { return G().load(n, lod) } catch { return null } },
  tex: (n: string) => { const s = G(), p = s.pixels(n); if (!p) return null; const [w, h] = s.size(n); return 'jpg' in p ? { jpg: p.jpg, w, h, alpha: p.alpha, two: p.two } : { ...shrink(p as any), w, h, alpha: p.alpha, two: p.two } },
  anim: (n: string) => { const b = G().fs.read('xanim/' + n); try { return b && parseXAnim(b) } catch { return null } },
  windows: (id: string) => G().windows(id),
  stock: (id: string) => stockOf(G(), id),
  building: (key: string) => { const [id, only] = key.split('|'), p = G().piece(id), b = G().building(id), out = only && b ? outsideOf(G(), id) : null; return p && b ? { batches: toBatches((out?.prims ?? b.prims).concat(p.ents.flatMap(e => e.prims))), box: b.box, models: p.ents.filter(e => e.k.classname === 'misc_model' && (!out || out.sees(((q: number[]) => [q[0], q[1], q[2] + 12] as [number, number, number])(e.k.origin.split(' ').map(Number))))).map(e => ({ m: e.k.model.replace(/^xmodel\//, ''), o: e.k.origin.split(' ').map(Number), a: e.k.angles.split(' ').map(Number), s: +(e.k.modelscale ?? 1) })), nodes: p.nodes.map(n => n.o), covers: G().floored(id), doors: p.ents.filter(e => e.k.targetname === 'fe_stockdoor').length, doorAt: p.ents.filter(e => e.k.targetname === 'fe_stockdoor').map(e => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const q of toBatches(e.prims)) for (let i = 0; i < q.pos.length; i++) { b[i % 3] = Math.min(b[i % 3], q.pos[i]); b[3 + i % 3] = Math.max(b[3 + i % 3], q.pos[i]) } const O = e.prims.flatMap(q => q instanceof Brush && q.faces.some(f => f.sh === 'common/origin') ? q.verts() : []); return O.length ? [...b, O.reduce((s, v) => s + v[0], 0) / O.length, O.reduce((s, v) => s + v[1], 0) / O.length] : b }) } : null },
  sound: (n: string) => { if (n.startsWith('wav:')) { const f = P('sounds', path.basename(n.slice(4))); return fs.existsSync(f) ? fs.readFileSync(f) : null } const r = G().alias(n)?.[0]?.split(',')[2]; return r ? G().fs.read('sound/' + r) : null },
  addWav: async () => { const f = (await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'WAV', extensions: ['wav'] }] })).filePaths[0]; if (!f) return ''; const n = path.basename(f).toLowerCase().replace(/[^a-z0-9.]+/g, '_'); fs.copyFileSync(f, P('sounds', n)); return 'wav:' + n },
  addPic: async () => { const f = (await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'JPG, PNG', extensions: ['jpg', 'jpeg', 'png'] }] })).filePaths[0]; return f ? H.takePic(f) : '' },
  takePic: (f: string) => { const i = nativeImage.createFromPath(f); if (i.isEmpty()) return ''; const n = (path.basename(f).replace(/\.\w+$/, '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '_').slice(0, 30) || 'resim') + '.jpg'; fs.writeFileSync(P('pics', n), i.resize({ width: 1024, height: 1024, quality: 'best' }).toJPEG(88)); return 'pic:' + n },
  pic: (n: string) => { const f = P('pics', path.basename(n)); return fs.existsSync(f) ? 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64') : '' }, picList: () => fs.readdirSync(path.dirname(P('pics', 'x'))).filter(n => n.endsWith('.jpg')).sort(),
  missions: () => { const d = path.dirname(P('projects', 'x')); return [...new Set([...fs.readdirSync(d).filter(n => n.endsWith('.femap')).map(n => path.join(d, n)), ...S.recent])].flatMap(f => { const p = fs.existsSync(f) ? readJ<any>(f, null) : null; if (!p || p.format !== 1 || p.whole) return []; const map = mapName(p.map || p.title); return [{ f, title: String(p.title || map), map, base: !!p.base, next: String(p.start?.end?.next ?? ''), built: ['.bsp'].every(x => fs.existsSync(path.join(S.game, 'Main', 'maps', map + x))) || fs.existsSync(path.join(S.game, 'Main', `zzz_${map}.pk3`)), at: fs.statSync(f).mtimeMs }] }).sort((a, b) => b.at - a.at).filter((q, i, l) => l.findIndex(z => z.map === q.map) === i) },
  houses: () => { const d = path.dirname(P('houses', 'x')); return fs.readdirSync(d).filter(n => /^[\w-]+\.fehouse$/.test(n)).flatMap(n => { const v = readJ<any>(path.join(d, n), null), k = readKept(v); return k ? [{ id: n.replace(/\.fehouse$/, ''), at: +v.at || 0, ...k }] : [] }).sort((a, b) => b.at - a.at) },
  rooms: () => { const d = path.dirname(P('rooms', 'x')); return fs.readdirSync(d).filter(n => /^[\w-]+\.feroom$/.test(n)).flatMap(n => { const v = readJ<any>(path.join(d, n), null), k = readRoom(v); return k ? [{ id: n.replace(/\.feroom$/, ''), at: +v.at || 0, ...k }] : [] }).sort((a, b) => b.at - a.at) },
  roomSave: (v: any) => { const k = readRoom(v); if (!k) return ''; const id = mapName(k.name) + '-' + Date.now().toString(36); try { saveSafe(P('rooms', id + '.feroom'), JSON.stringify({ format: 'feroom', v: 1, at: Date.now(), ...k })); return id } catch { return '' } },
  roomDel: async (id: string) => { if (!/^[\w-]+$/.test(id)) return; for (const e of ['.feroom', '.feroom.bak']) { const f = P('rooms', id + e); if (fs.existsSync(f)) await shell.trashItem(f) } },
  houseSave: (h: { id?: string; name: string; d: any }) => keepHouse(h),
  houseDel: async (id: string) => { if (!/^[\w-]+$/.test(id)) return; for (const e of ['.fehouse', '.fehouse.bak']) { const f = P('houses', id + e); if (fs.existsSync(f)) await shell.trashItem(f) } },
  houseExport: async (id: string) => { const a = P('houses', id + '.fehouse'); if (!/^[\w-]+$/.test(id) || !fs.existsSync(a)) return false; const f = (await dialog.showSaveDialog(win, { defaultPath: id.replace(/-[a-z0-9]+$/, '') + '.fehouse', filters: [{ name: 'Frontline', extensions: ['fehouse'] }] })).filePath; if (!f) return false; fs.copyFileSync(a, f); return true },
  houseImport: async () => { const f = (await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'Frontline', extensions: ['fehouse'] }] })).filePaths[0]; if (!f) return null; const k = readKept(readJ(f, null)); return k && keepHouse(k) ? { ok: true } : { error: true } },
  thumb: (k: string, png?: string) => { const f = P('thumbs', (k.startsWith('b:') ? 'v8_' : /^[hu]:/.test(k) ? 'v6_' : 'v5_') + k.replace(/[^\w.-]+/g, '_') + '.webp'); if (png) { fs.writeFileSync(f, Buffer.from(png.split(',')[1], 'base64')); return png } return fs.existsSync(f) ? 'data:image/webp;base64,' + fs.readFileSync(f).toString('base64') : '' },
  save: async (p: Project, f?: string) => { if (!f) f = (await dialog.showSaveDialog(win, { defaultPath: P('projects', mapName(p.title) + '.femap'), filters: [{ name: 'Frontline', extensions: ['femap'] }] })).filePath; if (!f) return ''; saveSafe(f, JSON.stringify(p)); S.recent = [f, ...S.recent.filter(q => q !== f)].slice(0, 8); saveS(); return f },
  auto: (p: Project, f: string) => { saveSafe(P('autosave.json'), JSON.stringify({ f, t: Date.now(), p })); return true }, autoLoad: () => readJ(P('autosave.json'), null), autoClear: () => fs.rmSync(P('autosave.json'), { force: true }),
  open: async (f?: string) => { if (!f) f = (await dialog.showOpenDialog(win, { defaultPath: P('projects', 'x').slice(0, -1), properties: ['openFile'], filters: [{ name: 'Frontline', extensions: ['femap'] }] })).filePaths[0]; if (!f) return null; const p = readJ<any>(f, null); if (!p || p.format !== 1) return { error: true }; S.recent = [f, ...S.recent.filter(q => q !== f)].slice(0, 8); saveS(); return { f, p } },
  library: () => { const d = path.dirname(P('projects', 'x')); return [...new Set([...S.recent, ...(fs.existsSync(d) ? fs.readdirSync(d).filter(n => n.endsWith('.femap')).map(n => path.join(d, n)) : [])])].flatMap(f => { try { return [{ f, at: fs.statSync(f).mtimeMs }] } catch { return [] } }).sort((a, b) => b.at - a.at).slice(0, 30).flatMap(({ f, at }) => { const p = readJ<any>(f, null); if (!p || p.format !== 1) return []; const c = coverOf(f); return [{ f, at, title: String(p.title || path.basename(f, '.femap')), s: sketch(p), pic: fs.existsSync(c) ? 'data:image/jpeg;base64,' + fs.readFileSync(c).toString('base64') : '' }] }) },
  coverHas: (f: string) => fs.existsSync(coverOf(f)), coverSave: (f: string, b: string) => { fs.mkdirSync(path.dirname(coverOf(f)), { recursive: true }); fs.writeFileSync(coverOf(f), Buffer.from(b, 'base64')); return true },
  samples: () => { try { return fs.readdirSync(path.join(res, 'samples')).filter(f => f.endsWith('.femap')).map(f => ({ f: path.join(res, 'samples', f), ...(p => ({ p: p.title, s: sketch(p) }))(readJ<any>(path.join(res, 'samples', f), {})) })) } catch { return [] } }, sample: (f: string) => readJ(f, null),
  check: (p: Project) => { try { return check(p, G(), build(p, G())) } catch (e) { return [{ lv: 'error', m: [String(e), String(e)] }] } },
  build: doBuild, again, direct, cancel: () => { cur?.abort(); return true }, running,
  /** which original missions are replaced; taking one out brings the stock mission back */
  placed: () => placed(S.game), unplace: async (m: string) => { if (!/^\w+$/.test(m)) return false; if ((await running()).includes('CoDSP.exe')) return false; try { fs.rmSync(placeFile(S.game, m), { force: true }); return true } catch { return false } },
  export: async (p: Project, kind: 'pk3' | 'map') => { p = { ...p, map: p.whole ? p.base! : mapName(p.map || p.title) }; const f = (await dialog.showSaveDialog(win, { defaultPath: P('export', kind === 'pk3' ? `${p.whole ? 'fe_' + p.map + '/' : ''}zzz_${p.map}.pk3` : p.map + '.map') })).filePath; if (!f) return ''; const b = build(p, G()); if (kind === 'map') fs.writeFileSync(f, b.map, 'latin1'); else { if (!fs.existsSync(path.join(mapsDir(p, S.game), p.map + '.bsp'))) return 'nobuild'; exportPk3(p, b, G(), dirs(), f) } return f },
  openExternal: (u: string) => { if (/^https:\/\//.test(u)) shell.openExternal(u) }, showFile: (f: string) => shell.showItemInFolder(f), title: (t: string) => win.setTitle(t), full: () => win.setFullScreen(!win.isFullScreen()),
}
/** RGBA to the BGRA order of the system, without holes */
const swap = (d: Uint8Array) => { const o = new Uint8Array(d.length); for (let i = 0; i < d.length; i += 4) { o[i] = d[i + 2]; o[i + 1] = d[i + 1]; o[i + 2] = d[i]; o[i + 3] = 255 } return o }
/** half size until 512, box filter */
function shrink(p: { w: number; h: number; data: Uint8Array }) { let { w, h, data } = p; while (w > 512 || h > 512) { const W = Math.max(1, w >> 1), Q = Math.max(1, h >> 1), d = new Uint8Array(W * Q * 4); for (let y = 0; y < Q; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 4; c++) { const a = (y * 2 * w + x * 2) * 4 + c; d[(y * W + x) * 4 + c] = (data[a] + data[a + 4] + data[a + w * 4] + data[a + w * 4 + 4]) >> 2 } w = W; h = Q; data = d } return { pw: w, ph: h, data } }
if (!process.env.FE_DATA && !app.requestSingleInstanceLock()) app.quit()
/** test runs must not take the focus from whatever is on the screen */
const quiet = !!process.env.FE_QUIET
// after a fault of the graphics driver the browser part would refuse to draw 3D until the next start
app.commandLine.appendSwitch('disable-gpu-process-crash-limit'); app.disableDomainBlockingFor3DAPIs()
app.whenReady().then(() => {
  Menu.setApplicationMenu(null); for (const [k, f] of Object.entries(H)) ipcMain.handle(k, async (_e, ...a) => f(...a))
  win = new BrowserWindow({ width: 1600, height: 940, minWidth: 1180, minHeight: 700, show: false, backgroundColor: '#14171a', title: 'Frontline Editor', icon: path.join(res, 'build/icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, spellcheck: false, backgroundThrottling: !quiet }, ...(quiet ? { x: Number(process.env.FE_X ?? -3000), y: 0, skipTaskbar: true, focusable: false } : {}) })
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', e => e.preventDefault())
  win.once('ready-to-show', () => { if (quiet) win.showInactive(); else { win.maximize(); win.show() } }); win.loadFile(path.join(__dirname, 'index.html'))
  aiRun(); let sure = false; win.on('close', e => { if (sure) return; e.preventDefault(); send('closing', 0) }); ipcMain.on('close-ok', () => { sure = true; win.close() })
  if (!packed) win.webContents.on('before-input-event', (_e, i) => { if (i.key === 'F12' && i.type === 'keyDown') win.webContents.toggleDevTools() })
})
app.on('window-all-closed', () => app.quit())
// a version that was fetched while somebody worked is put in place when the program is closed
app.on('will-quit', () => { if (auto() && up.st.s === 'ready') upRun(false) })
