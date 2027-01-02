/** The data folder of the program. Every process of it uses the same one. */
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { PackError } from '../core/pack.ts'
import type { PackMap } from '../core/pack.ts'
import type { Pack } from '../core/packlist.ts'
import type { Project } from '../core/schema.ts'
export const at = { home: '' }
export const P = (...a: string[]) => { const f = path.join(at.home, ...a); fs.mkdirSync(path.dirname(f), { recursive: true }); return f }
export const readJ = <T,>(f: string, d: T): T => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return d } }
export const saveSafe = (f: string, s: string) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.tmp', s); if (fs.existsSync(f)) fs.copyFileSync(f, f + '.bak'); fs.renameSync(f + '.tmp', f) }
/** the picture of a mission for the start screen */
export const coverOf = (f: string) => P('covers', createHash('sha1').update(path.resolve(f).toLowerCase()).digest('hex').slice(0, 20) + '.jpg')
export interface Settings { lang: 'tr' | 'en'; game: string; recent: string[]; width: number; height: number; fps: number; hints: boolean; done: boolean; /** lines of the game for developers at the top left */ tech?: boolean; /** every setting is shown */ expert?: boolean; /** false: only looks for a new version when asked */ autoUpdate?: boolean; /** a helper with artificial intelligence may connect (mcp.ts) */ ai?: boolean }
/** what a process beside the window has to know, sent along with every job */
export interface Ctx { S: Settings; guest: string; /** grows with every model the user adds */ own: number; home: string; res: string; version: string }
/** the missions of a pack; the one that is open counts as it is on the screen */
export function packMaps(k: Pack, now?: { f: string; p: Project }): PackMap[] { return k.maps.map(f => { const p = now && now.f === f ? now.p : readJ<Project | null>(f, null); if (!p) throw new PackError('gone', path.basename(f, '.femap')); return { p } }) }
