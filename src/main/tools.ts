/** Finding the game and getting the official map tools, only after the user agreed. */
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { createHash } from 'node:crypto'
import { execFile, spawn } from 'node:child_process'
export const KNOWN: Record<string, string> = { 'q3map.exe': 'b7a3cbb2d003e241e97b87d824aa6c61b29cb9b42481641eaca6aed07bc6226a', 'flare.exe': '3d825c0eb656faff02dbcb6c5773253966238695774eeef6f35fa9620ef3534e' }
export const MODDB = 'https://www.moddb.com/games/call-of-duty/downloads/call-of-duty-1-mod-tools-no-installer-version'
export const MODDB_MD5 = 'ab250cf9ee6c7b7300071f07503427f1'
const sha = (f: string) => createHash('sha256').update(fs.readFileSync(f)).digest('hex')
export function checkGame(dir: string) {
  const E = (f: string) => fs.existsSync(path.join(dir, f)), paks = [0, 1, 2, 3, 4, 5].filter(i => !E(`Main/pak${i}.pk3`)); let write = false
  if (E('Main')) try { const t = path.join(dir, 'Main', '.fe_test'); fs.writeFileSync(t, ''); fs.rmSync(t); write = true } catch { /* read only */ }
  const bin = path.join(dir, 'Tools', 'bin'), tools = Object.keys(KNOWN).map(n => { const f = path.join(bin, n), has = fs.existsSync(f); return { n, has, known: has && sha(f) === KNOWN[n] } })
  return { dir, exe: E('CoDSP.exe'), paks: paks.map(i => `pak${i}.pk3`), write, tools, ok: E('CoDSP.exe') && !paks.length, ready: E('CoDSP.exe') && !paks.length && tools.every(t => t.has) }
}
const reg = (k: string, v: string) => new Promise<string>(r => execFile('reg', ['query', k, '/v', v], { windowsHide: true }, (_e, o) => r(o?.match(/REG_SZ\s+(.+)/)?.[1]?.trim() ?? '')))
export async function findGames(): Promise<string[]> {
  const c = new Set<string>(), K = ['HKLM\\SOFTWARE\\WOW6432Node\\Activision\\Call of Duty', 'HKLM\\SOFTWARE\\Activision\\Call of Duty', 'HKCU\\SOFTWARE\\Classes\\VirtualStore\\MACHINE\\SOFTWARE\\WOW6432Node\\Activision\\Call of Duty']
  for (const k of K) c.add(await reg(k, 'InstallPath'))
  const steam = await reg('HKCU\\SOFTWARE\\Valve\\Steam', 'SteamPath'); if (steam) { c.add(path.join(steam, 'steamapps/common/Call of Duty')); try { for (const m of fs.readFileSync(path.join(steam, 'steamapps/libraryfolders.vdf'), 'utf8').matchAll(/"path"\s+"([^"]+)"/g)) c.add(path.join(m[1].replaceAll('\\\\', '\\'), 'steamapps/common/Call of Duty')) } catch { /* no steam */ } }
  for (const d of 'CDEFGHIJ') for (const s of ['Call of Duty', 'Games/Call of Duty', 'Activision/Call of Duty', 'GOG Games/Call of Duty', 'Oyunlar/Call of Duty', 'Program Files (x86)/Call of Duty', 'Program Files (x86)/Activision/Call of Duty', 'Program Files/Call of Duty', 'SteamLibrary/steamapps/common/Call of Duty']) c.add(`${d}:/${s}`)
  return [...c].filter(Boolean).map(p => path.normalize(p)).filter((p, i, a) => a.findIndex(q => q.toLowerCase() === p.toLowerCase()) === i && fs.existsSync(path.join(p, 'CoDSP.exe')))
}
function unzip(b: Buffer) {
  const o: { name: string; data: () => Buffer }[] = [], e = b.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6])); if (e < 0) return o
  for (let q = b.readUInt32LE(e + 16), n = b.readUInt16LE(e + 10); n--;) { const nl = b.readUInt16LE(q + 28), m = b.readUInt16LE(q + 10), cs = b.readUInt32LE(q + 20), off = b.readUInt32LE(q + 42), name = b.toString('latin1', q + 46, q + 46 + nl).replaceAll('\\', '/'); o.push({ name, data: () => { const s = off + 30 + b.readUInt16LE(off + 26) + b.readUInt16LE(off + 28), raw = b.subarray(s, s + cs); return m ? zlib.inflateRawSync(raw) : raw } }); q += 46 + nl + b.readUInt16LE(q + 30) + b.readUInt16LE(q + 32) }
  return o
}
/** Accepts a .zip or a folder. Only the programs with the expected fingerprint are copied into <game>/Tools/bin. */
export function installTools(src: string, game: string): { ok: boolean; found: string[]; missing: string[]; other: string[] } {
  const got = new Map<string, Buffer>(), other: string[] = [], extra = new Map<string, Buffer>()
  const take = (n: string, d: () => Buffer) => { const k = path.basename(n).toLowerCase(); if (KNOWN[k]) { const b = d(), h = createHash('sha256').update(b).digest('hex'); if (h === KNOWN[k]) got.set(k, b); else other.push(n) } else if (/^(cod\.ini|cod\.def|flare\.cfg)$/.test(k)) extra.set(k, d()); else if (k.endsWith('.zip')) for (const z of unzip(d())) take(z.name, z.data) }
  const walk = (d: string, depth: number) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { if (depth < 5) walk(f, depth + 1) } else if (/\.(exe|zip|ini|def|cfg)$/i.test(e.name)) take(e.name, () => fs.readFileSync(f)) } }
  if (fs.statSync(src).isDirectory()) walk(src, 0); else if (/\.zip$/i.test(src)) take(src, () => fs.readFileSync(src)); else walk(path.dirname(src), 4)
  const bin = path.join(game, 'Tools', 'bin'), missing = Object.keys(KNOWN).filter(k => !got.has(k) && !fs.existsSync(path.join(bin, k)))
  if (got.size) { fs.mkdirSync(bin, { recursive: true }); for (const [k, b] of [...got, ...extra]) if (!fs.existsSync(path.join(bin, k))) fs.writeFileSync(path.join(bin, k), b) }
  return { ok: !missing.length, found: [...got.keys()], missing, other }
}
/** which programs of the game run now */
export const running = () => new Promise<string[]>(r => { const c = spawn('tasklist', ['/fo', 'csv', '/nh'], { windowsHide: true }); let o = ''; c.stdout.on('data', d => o += d); c.on('close', () => r(['CoDSP.exe', 'q3map.exe', 'flare.exe', 'CoDMP.exe'].filter(n => o.toLowerCase().includes(`"${n.toLowerCase()}"`)))); c.on('error', () => r([])) })
