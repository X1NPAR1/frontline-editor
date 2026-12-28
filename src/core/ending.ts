/** What comes after a mission: the next one, the weapons the player takes along, and the two big pictures of the game for defeat and victory */
import type { L, Project } from './schema.ts'
export interface Ending {
  /** picture while the mission loads; empty: that of the game */ load?: string
  /** map name of the mission that follows; empty: back to the menu */ next?: string; /** its name for the reader */ title?: string; /** the player keeps his weapons */ keep?: boolean
  /** picture and saying of the two screens; empty: those of the game */ die?: Screen; won?: Screen
  /** name at the top of both screens. The letters are a picture, `ink` holds it (see packInk) */ name?: string; ink?: string
}
export interface Screen { pic?: string; text?: string }
export const endOf = (p: Project): Ending => (p.start.end ?? {}) as Ending
export const setEnd = (p: Project, c: Partial<Ending>): Project => { const e: any = { ...endOf(p), ...c }; for (const k of Object.keys(e)) if (e[k] === undefined || e[k] === '' || e[k] === false) delete e[k]; const { end: _e, ...s } = p.start; return { ...p, start: Object.keys(e).length ? { ...s, end: e } : s } }
export const setScreen = (p: Project, k: 'die' | 'won', c: Screen): Project => { const s: any = { ...endOf(p)[k], ...c }; for (const q of Object.keys(s)) if (!s[q]) delete s[q]; return setEnd(p, { [k]: Object.keys(s).length ? s : undefined }) }

const MAPS = 'training pathfinder burnville dawnville carride brecourt chateau powcamp pegasusnight pegasusday dam truckride airfield ship stalingrad redsquare trainstation sewer pavlov factory railyard tankdrivecountry tankdrivetown hurtgen rocket berlin'.split(' ')
export const STOCKMAPS = MAPS
/** pictures of the game that fill the screen */
export const PICS: [string, L][] = [
  ...([['american', ['Amerikan', 'American']], ['british', ['İngiliz', 'British']], ['russian', ['Sovyet', 'Soviet']]] as [string, L][]).flatMap(([k, l]) => [[`levelshots/deadscreen/defeat_${k}.dds`, [`Yenilgi: ${l[0]}`, `Defeat: ${l[1]}`]], [`levelshots/victoryscreen/victory_${k}.dds`, [`Zafer: ${l[0]}`, `Victory: ${l[1]}`]]] as [string, L][]),
  ...MAPS.map(m => [`levelshots/${m}.dds`, [m, m]] as [string, L])]
/** a picture of the user is kept in the data folder and written pic:name.jpg */
export const own = (v?: string) => v?.startsWith('pic:') ? v.slice(4) : ''
export const picPath = (v: string) => own(v) ? `levelshots/fe/${own(v)}` : v

/** the name as a picture: 512 x 64 dots, each from 0 to 15, in runs */
export const INKW = 512, INKH = 64
export function packInk(a: Uint8Array | Uint8ClampedArray): string { const o: number[] = []; for (let i = 0; i < a.length;) { const v = a[i] >> 4; let n = 1; while (n < 16 && i + n < a.length && a[i + n] >> 4 === v) n++; if (v === 0 && n === 16) { let k = 1; while (k < 255 && i + (k + 1) * 16 <= a.length && a.subarray(i + k * 16, i + (k + 1) * 16).every(q => q < 16)) k++; if (k > 1) { o.push(0x0f, k); i += k * 16; continue } n = 15 } o.push(v << 4 | n - 1); i += n } let s = ''; for (const b of o) s += String.fromCharCode(b); return btoa(s) }
export function openInk(t: string): Uint8Array { const s = atob(t), a = new Uint8Array(INKW * INKH); let i = 0; for (let j = 0; j < s.length; j++) { const b = s.charCodeAt(j); if (b === 0x0f) { i += (s.charCodeAt(++j) || 0) * 16; continue } const n = (b & 15) + 1; a.fill((b >> 4) * 17, i, i + n); i += n } return a }
/** white letters with a soft dark edge, twice as large, as the engine reads it */
export function inkTga(t: string): Uint8Array {
  const a = openInk(t), W = INKW * 2, H = INKH * 2, o = new Uint8Array(18 + W * H * 4); o[2] = 2; o[12] = W & 255; o[13] = W >> 8; o[14] = H & 255; o[15] = H >> 8; o[16] = 32; o[17] = 8 | 32
  const at = (x: number, y: number) => x < 0 || y < 0 || x >= INKW || y >= INKH ? 0 : a[y * INKW + x], big = (x: number, y: number) => { const u = (x - .5) / 2, v = (y - .5) / 2, i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j; return (at(i, j) * (1 - p) + at(i + 1, j) * p) * (1 - q) + (at(i, j + 1) * (1 - p) + at(i + 1, j + 1) * p) * q }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = 18 + (y * W + x) * 4, l = big(x, y), s = big(x - 3, y - 3) * .75, e = l + s * (1 - l / 255), c = e > 0 ? Math.round(235 * l / e) : 0; o[k] = o[k + 1] = o[k + 2] = c; o[k + 3] = Math.round(Math.min(255, e)) } return o
}
export const inkFile = (map: string) => `levelshots/level_name_text/hud@fe_${map}.tga`
