import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
/** a finished build that can be played again as it is: what it was made of, how well, and the files it left in the game */
export interface Ready { k: string; q: 'fast' | 'full'; files: Record<string, string> }
/** size and time of a file, empty when it is gone */
export const stampOf = (f: string) => { try { const s = fs.statSync(f); return s.size + ':' + Math.round(s.mtimeMs) } catch { return '' } }
/** everything in a folder, so that a sound or picture that was exchanged counts as a change */
export const stampDir = (d: string): string => { try { return fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).map(n => n.name + '=' + (n.isDirectory() ? stampDir(path.join(d, n.name)) : stampOf(path.join(d, n.name)))).join('|') } catch { return '' } }
/** the project as it stands, without its cover picture, and whatever else goes into the build */
export const readyKey = (p: object, more: string[]) => { const { covers: _, ...q } = p as any; return createHash('sha1').update(JSON.stringify(q) + '\n' + more.join('\n')).digest('hex') }
export const makeReady = (k: string, q: 'fast' | 'full', files: string[]): Ready => ({ k, q, files: Object.fromEntries(files.map(f => [f, stampOf(f)])) })
/** nothing changed and nothing is missing. A map in final quality also serves for a quick play, never the other way round */
export const isReady = (r: Ready | undefined, k: string, want: 'fast' | 'full') => !!r && r.k === k && (r.q === 'full' || want === 'fast') && Object.entries(r.files).every(([f, s]) => !!s && stampOf(f) === s)
