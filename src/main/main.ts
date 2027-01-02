import { RELEASES, Updater } from './update.ts'
import { app, BrowserWindow, dialog, ipcMain, Menu, nativeImage, safeStorage, shell, utilityProcess } from 'electron'
import { GhError, GitHub } from './github.ts'
import { PackError, linked } from '../core/pack.ts'
import { chained, nextIn, readPack } from '../core/packlist.ts'
import type { Pack } from '../core/packlist.ts'
import { repoSlug } from '../core/slug.ts'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { mapName } from '../core/compile.ts'
import { cureOf } from '../core/cure.ts'
import { relitOf } from '../core/lightset.ts'
import { placed, placeFile } from '../core/pipeline.ts'
import type { Project } from '../core/schema.ts'
import { readKept } from '../core/planedit.ts'
import { readRoom } from '../core/roomkeep.ts'
import { createHash } from 'node:crypto'
import { Mcp, newKey } from './mcp.ts'
import { MODDB, MODDB_MD5, checkGame, findGames, installTools, running } from './tools.ts'
import { Hand, newest } from './crew.ts'
import { P, at, coverOf, packMaps, readJ, saveSafe } from './disk.ts'
import type { Settings } from './disk.ts'

const packed = app.isPackaged, res = packed ? process.resourcesPath : path.join(__dirname, '..')
const data = process.env.FE_DATA ?? (packed ? path.join(path.dirname(process.execPath), 'data') : path.join(__dirname, '../../_gecici/fe/data'))
let home = data; try { fs.mkdirSync(home, { recursive: true }); fs.accessSync(home, fs.constants.W_OK) } catch { home = path.join(app.getPath('documents'), 'Frontline Editor'); fs.mkdirSync(home, { recursive: true }) }
app.setPath('userData', path.join(home, 'profile')); app.setPath('sessionData', path.join(home, 'profile')); app.setPath('crashDumps', path.join(home, 'profile', 'dumps'))
at.home = home
/** a house the user made, kept as an own file; gives its name on disk */
const keepHouse = (h: { id?: string; name: string; d: any }): string => { const k = readKept(h); if (!k) return ''; const id = h.id && /^[\w-]+$/.test(h.id) ? h.id : mapName(k.name) + '-' + Date.now().toString(36); try { saveSafe(P('houses', id + '.fehouse'), JSON.stringify({ format: 'fehouse', v: 1, at: Date.now(), ...k })); return id } catch { return '' } }
/** the language chosen in the installer */
const firstLang = (): 'tr' | 'en' => { try { return fs.readFileSync(path.join(path.dirname(process.execPath), 'lang.txt'), 'utf8').trim() === 'en' ? 'en' : 'tr' } catch { return 'tr' } }
let S: Settings = { lang: firstLang(), game: '', recent: [], width: 1920, height: 1080, fps: 125, hints: true, done: false, ...readJ(P('settings.json'), {}) }
const up = new Updater(P('update', 'x').slice(0, -2), s => { if (win) send('update', s) }, !app.isPackaged && process.env.FE_UPDATE_API ? { api: process.env.FE_UPDATE_API, now: process.env.FE_NOW ?? app.getVersion() } : undefined); let gone = false
const saveS = () => saveSafe(P('settings.json'), JSON.stringify(S, null, 1))
let win: BrowserWindow
const send = (ch: string, d: any) => { if (!win.isDestroyed()) win.webContents.send(ch, d) }
// ---- the processes beside the window: everything that takes longer than a moment is done by them (crew.ts)
/** the map from outside that is open now ('' = none) */
let guest = '', own = 0, busy = '', playing = false
const ctx = () => ({ S, guest, own, home, res, version: app.getVersion() })
const crew = (kind: 'work' | 'look' | 'check', rest = 0) => new Hand({ ctx, rest, hear: (ch, d) => { if (ch === 'play') playing = d; else send(ch, d) }, make: () => utilityProcess.fork(path.join(__dirname, 'work.cjs'), [kind], { serviceName: 'Frontline Editor ' + kind, stdio: 'ignore' }),
  lost: (c, stopped) => c === 'build' ? stopped ? { ok: false, step: 'cancel' } : { ok: false, step: 'other', log: 'work process ended', cure: cureOf('other', '') } : c === 'relit' ? null : c === 'guestOpen' ? { why: 'build', log: '' } : c === 'check' ? [] : undefined, gone: () => { if (kind === 'work') playing = false } })
/** builds and whatever needs a whole map; looking into the files of the game; the quiet check while somebody works */
const work = crew('work'), look = crew('look'), quietly = crew('check', 240000)
/** what loads the processor for long comes one after the other */
const alone = async (c: string, h: Hand, a: any[], no: () => any) => { if (busy) return no(); busy = c; try { return await h.call(c, a) } finally { busy = '' } }
const checking = newest((p: Project) => quietly.call('check', [p]))
const files = (l: { path: string; data: Uint8Array }[]) => l.map(q => ({ path: q.path, data: Buffer.from(q.data.buffer, q.data.byteOffset, q.data.byteLength) }))
const packed1 = async (k: Pack, now?: { f: string; p: Project }) => { const r = await work.call('packAll', [k, now]); if (r.bad) throw new PackError(r.bad.error, r.bad.more); return files(r.f) }
/** these only read, and the process for looking answers them as they are */
const LOOK = 'guestLook ownLook guestScripts scripts texts script baseTint baseLight cutFind cutMesh cutLay cutLook baseMesh sky basePart index model tex anim windows stock building sound missions library samples'.split(' ')
up.clean()
const auto = () => S.autoUpdate !== false && (up.st.can && (packed || !!up.test))
/** the installer closes the program: never while a map is built or the game runs */
const upRun = (again: boolean) => { if (gone || busy || playing) return false; saveS(); gone = up.run(again); if (gone && again && !up.test) setTimeout(() => app.exit(0), 300); return gone }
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
const packFail = (e: unknown) => e instanceof PackError ? { error: e.code, more: e.what } : ghFail(e)
/** into a new folder, or over what this program wrote there before */
function intoFolder(at: string, n: string, f: { path: string; data: Buffer }[]) { let dir = path.join(at, n); for (let i = 2; fs.existsSync(dir) && !fs.existsSync(path.join(dir, 'frontline.json')); i++) dir = path.join(at, `${n}-${i}`); for (const q of f) { const t = path.join(dir, q.path); fs.mkdirSync(path.dirname(t), { recursive: true }); fs.writeFileSync(t, q.data) } return path.join(dir, 'README.md') }
const H: Record<string, (...a: any[]) => any> = {
  aiInfo: () => aiInfo(), aiSet: async (on: boolean) => { S = { ...S, ai: !!on }; saveS(); await aiRun(); return aiInfo() }, /** the old key stops working at once */ aiNewKey: async () => { await aiRun(true); return aiInfo() }, aiDone: (n: number, r: any) => { aiJobs.get(n)?.(r) },
  ghWho: async () => { if (!ghLoad()) return { error: 'none' }; try { return { login: (await new GitHub(ghKey, ghApi).user()).login } } catch (e) { return ghFail(e) } },
  ghLogin: async (k: string) => { try { k = String(k || await ghAccount()).trim(); if (!/^[\w-]{20,300}$/.test(k)) throw new GhError('wrong'); const u = await new GitHub(k, ghApi).user(); ghKey = k; const safe = safeStorage.isEncryptionAvailable(); if (safe) fs.writeFileSync(ghFile(), safeStorage.encryptString(k)); return { login: u.login, loose: !safe } } catch (e) { return ghFail(e) } },
  ghLogout: () => { ghKey = ''; fs.rmSync(ghFile(), { force: true }); return true },
  ghSend: async (p: Project, o: { name: string; priv: boolean }) => { try { if (!ghLoad()) throw new GhError('login'); const f = files(await work.call('repoFiles', [p])); return await new GitHub(ghKey, ghApi).send(repoSlug(o.name), f, { priv: o.priv !== false, msg: `${p.title || p.map}: Frontline Editor`, about: `${p.title || p.map} - Call of Duty (2003)` }, (f, t) => send('gh', { f, t })) } catch (e) { return ghFail(e) } },
  ghFolder: async (p: Project, to = '') => { try { const f = files(await work.call('repoFiles', [p])), at = to || (await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] })).filePaths[0]; if (!at) return {}; const n = repoSlug(p.title || p.map || ''); return { dir: intoFolder(at, n, f) } } catch (e) { return ghFail(e) } },
  packs: () => { const d = path.dirname(P('packs', 'x')); return fs.readdirSync(d).filter(n => n.endsWith('.json')).flatMap(n => { const k = readPack(readJ(path.join(d, n), null)); return k ? [{ ...k, at: fs.statSync(path.join(d, n)).mtimeMs }] : [] }).sort((a, b) => b.at - a.at) },
  packSave: (v: any) => { const k = readPack(v); if (!k) return false; saveSafe(P('packs', k.id + '.json'), JSON.stringify(k)); return true },
  packDel: async (id: string) => { if (!/^[\w-]+$/.test(id)) return; for (const e of ['.json', '.json.bak']) { const f = P('packs', id + e); if (fs.existsSync(f)) await shell.trashItem(f) } },
  packSend: async (v: any, o: { name: string; priv: boolean }, now?: { f: string; p: Project }) => { try { if (!ghLoad()) throw new GhError('login'); const k = readPack(v)!, f = await packed1(k, now); return await new GitHub(ghKey, ghApi).send(repoSlug(o.name), f, { priv: o.priv !== false, msg: `${k.title}: Frontline Editor`, about: `${k.title} - Call of Duty (2003)` }, (f, t) => send('gh', { f, t })) } catch (e) { return packFail(e) } },
  packFolder: async (v: any, now?: { f: string; p: Project }, to = '') => { try { const k = readPack(v)!, f = await packed1(k, now), at = to || (await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] })).filePaths[0]; return at ? { dir: intoFolder(at, repoSlug(k.title), f) } : {} } catch (e) { return packFail(e) } },
  packWrite: (v: any, now?: { f: string; p: Project }) => { try { const k = readPack(v)!, Q = linked(k, packMaps(k, now)), names = Q.map(q => q.map); k.maps.forEach((f, i) => { if (now?.f === f) return; const p = readJ<Project | null>(f, null)!; saveSafe(f, JSON.stringify(chained(p, nextIn(names, i, k.end), !!k.keep, names))) }); return { names } } catch (e) { return packFail(e) } },
  upState: () => up.st, upLook: () => up.look(), upLoad: () => up.load(), upRun: () => upRun(true), upPage: () => shell.openExternal(RELEASES),
  upStart: async () => { if (!auto()) return up.st; const s = await up.look(); return s.s === 'found' && !s.tried ? up.load() : s },
  settings: (n?: Partial<Settings>) => { if (n) { S = { ...S, ...n }; saveS() } return S },
  checkGame: (d: string) => checkGame(d), findGames: () => findGames(),
  pickFolder: async () => (await dialog.showOpenDialog(win, { properties: ['openDirectory'] })).filePaths[0] ?? '',
  installTools: (src: string, g: string) => installTools(src, g),
  pickTools: async (g: string) => { const f = (await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'CoD Tools', extensions: ['zip', 'exe'] }] })).filePaths[0]; return f ? installTools(f, g) : null },
  download: (g: string) => new Promise(done => {
    const w = new BrowserWindow({ width: 1100, height: 800, parent: win, autoHideMenuBar: true, title: 'ModDB', webPreferences: { partition: 'moddb', sandbox: true } }); let got = false
    w.webContents.setWindowOpenHandler(({ url }) => { if (/moddb\.com/.test(url)) w.loadURL(url); return { action: 'deny' } })
    w.webContents.session.on('will-download', (_e, it) => { const f = P('downloads', 'cod-tools.zip'); fs.rmSync(f, { force: true }); it.setSavePath(f); it.on('updated', () => send('download', { got: it.getReceivedBytes(), all: it.getTotalBytes() })); it.once('done', (_x, st) => { got = true; let r: any = { ok: false, state: st }; if (st === 'completed') try { r = { ...installTools(f, g), md5: createHash('md5').update(fs.readFileSync(f)).digest('hex') === MODDB_MD5 } } catch (x) { r = { ok: false, state: String(x) } } done(r); if (!w.isDestroyed()) w.close() }) })
    w.on('closed', () => { if (!got) done({ ok: false, state: 'closed' }) }); w.loadURL(MODDB)
  }),
  guestPick: async () => { const f = (await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'Call of Duty', extensions: ['bsp', 'map', 'pk3'] }] })).filePaths[0]; return f ? H.guestLook(f) : null }, 
  ownPick: async (dir: boolean) => { const f = (await dialog.showOpenDialog(win, dir ? { properties: ['openDirectory'] } : { properties: ['openFile'], filters: [{ name: 'Call of Duty', extensions: ['pk3'] }] })).filePaths[0]; return f ? H.ownLook(f) : null },
  addWav: async () => { const f = (await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'WAV', extensions: ['wav'] }] })).filePaths[0]; if (!f) return ''; const n = path.basename(f).toLowerCase().replace(/[^a-z0-9.]+/g, '_'); fs.copyFileSync(f, P('sounds', n)); return 'wav:' + n },
  addPic: async () => { const f = (await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'JPG, PNG', extensions: ['jpg', 'jpeg', 'png'] }] })).filePaths[0]; return f ? H.takePic(f) : '' },
  takePic: (f: string) => { const i = nativeImage.createFromPath(f); if (i.isEmpty()) return ''; const n = (path.basename(f).replace(/\.\w+$/, '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '_').slice(0, 30) || 'resim') + '.jpg'; fs.writeFileSync(P('pics', n), i.resize({ width: 1024, height: 1024, quality: 'best' }).toJPEG(88)); return 'pic:' + n },
  pic: (n: string) => { const f = P('pics', path.basename(n)); return fs.existsSync(f) ? 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64') : '' }, picList: () => fs.readdirSync(path.dirname(P('pics', 'x'))).filter(n => n.endsWith('.jpg')).sort(),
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
  coverHas: (f: string) => fs.existsSync(coverOf(f)), coverSave: (f: string, b: string) => { fs.mkdirSync(path.dirname(coverOf(f)), { recursive: true }); fs.writeFileSync(coverOf(f), Buffer.from(b, 'base64')); return true },
  sample: (f: string) => readJ(f, null),
  build: async (p: Project, o: any) => { const r = await alone('build', work, [p, o], () => { throw new Error('busy') }); if (r.step !== 'guest') guest = p.guest?.id ?? ''; return r },
  again: (p: Project) => busy ? 'busy' : work.call('again', [p]), direct: (p: Project, o: any) => busy ? 'busy' : work.call('direct', [p, o]), cancel: async () => { if (busy === 'build') await work.halt(); return true }, running,
  check: checking, /** how far each mission of a pack is built */ packLook: (v: any, now?: any) => work.call('packLook', [v, now]),
  guestOpen: async (o: any) => { const r = await alone('guestOpen', look, [o], () => ({ why: 'busy' })); if (r.p) guest = r.p.guest.id; return r }, guestUse: async (id: string) => { const ok = await look.call('guestUse', [id]); if (ok) guest = id ?? ''; return ok }, /** it cannot be ended the hard way, others wait for its pictures */ guestStop: () => look.halt(0),
  importWhole: (m: string) => { guest = ''; return look.call('importWhole', [m]) }, importBase: (m: string, men: boolean) => { guest = ''; return look.call('importBase', [m, men]) },
  relit: (m: string, r: unknown) => relitOf(r) ? alone('relit', look, [m, r], () => null) : look.call('relit', [m, r]),
  ownAdd: async (f: string, names: string[]) => { try { return await look.call('ownAdd', [f, names]) } finally { own++ } },
  levelshot: async (m: string) => { const p = await look.call('levelshot', [m]); return !p ? '' : p.jpg ? 'data:image/jpeg;base64,' + Buffer.from(p.jpg).toString('base64') : nativeImage.createFromBitmap(Buffer.from(p.bmp), { width: p.width, height: p.height }).toDataURL() },
  export: async (p: Project, kind: 'pk3' | 'map') => { p = { ...p, map: p.whole ? p.base! : mapName(p.map || p.title) }; const f = (await dialog.showSaveDialog(win, { defaultPath: P('export', kind === 'pk3' ? `${p.whole ? 'fe_' + p.map + '/' : ''}zzz_${p.map}.pk3` : p.map + '.map') })).filePath; if (!f) return ''; return work.call('exportTo', [p, kind, f]) },
  placed: () => placed(S.game), unplace: async (m: string) => { if (!/^\w+$/.test(m)) return false; if ((await running()).includes('CoDSP.exe')) return false; try { fs.rmSync(placeFile(S.game, m), { force: true }); return true } catch { return false } },
  openExternal: (u: string) => { if (/^https:\/\//.test(u)) shell.openExternal(u) }, showFile: (f: string) => shell.showItemInFolder(f), title: (t: string) => win.setTitle(t), full: () => win.setFullScreen(!win.isFullScreen()),
}
if (!process.env.FE_DATA && !app.requestSingleInstanceLock()) app.quit()
/** test runs must not take the focus from whatever is on the screen */
const quiet = !!process.env.FE_QUIET
// after a fault of the graphics driver the browser part would refuse to draw 3D until the next start
app.commandLine.appendSwitch('disable-gpu-process-crash-limit'); app.disableDomainBlockingFor3DAPIs()
app.whenReady().then(() => {
  for (const k of LOOK) H[k] = (...a) => look.call(k, a)
  Menu.setApplicationMenu(null); for (const [k, f] of Object.entries(H)) ipcMain.handle(k, async (_e, ...a) => f(...a))
  win = new BrowserWindow({ width: 1600, height: 940, minWidth: 1180, minHeight: 700, show: false, backgroundColor: '#14171a', title: 'Frontline Editor', icon: path.join(res, 'build/icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, spellcheck: false, backgroundThrottling: !quiet }, ...(quiet ? { x: Number(process.env.FE_X ?? -3000), y: 0, skipTaskbar: true, focusable: false } : {}) })
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', e => e.preventDefault())
  win.once('ready-to-show', () => { if (quiet) win.showInactive(); else { win.maximize(); win.show() } }); win.loadFile(path.join(__dirname, 'index.html'))
  aiRun(); let sure = false; win.on('close', e => { if (sure) return; e.preventDefault(); send('closing', 0) }); ipcMain.on('close-ok', () => { sure = true; win.close() })
  if (!packed) win.webContents.on('before-input-event', (_e, i) => { if (i.key === 'F12' && i.type === 'keyDown') win.webContents.toggleDevTools() })
})
app.on('window-all-closed', () => app.quit())
app.on('will-quit', () => { for (const h of [work, look, quietly]) h.kill() })
// a version that was fetched while somebody worked is put in place when the program is closed
app.on('will-quit', () => { if (auto() && up.st.s === 'ready') upRun(false) })
