/** Mountains: heights that are added to the drawn ground, what they look like, and the ones far behind the border. */
import { Patch } from './mapfile.ts'
import type { PVert } from './mapfile.ts'
import type { Obj, Project } from './schema.ts'

export type MountLook = 'green' | 'rock' | 'cliff' | 'snow'
type L = [string, string]
/** ready kinds: height, width at the foot, how rugged */
export const MOUNTS: Record<MountLook, { l: L; s: L; h: number; w: number; rough: number }> = {
  green: { l: ['Yeşil tepe', 'Green hill'], s: ['Yumuşak yamaç, üstünde yürünür', 'Gentle slopes, one can walk on it'], h: 480, w: 2800, rough: 30 },
  rock: { l: ['Kayalık dağ', 'Rocky mountain'], s: ['Dik kaya, eteği çimen', 'Steep rock with a green foot'], h: 1700, w: 3000, rough: 60 },
  cliff: { l: ['Uçurum', 'Cliff'], s: ['Üstü düz, kenarları duvar gibi', 'Flat on top, sides like a wall'], h: 700, w: 2000, rough: 45 },
  snow: { l: ['Karlı dağ', 'Snowy mountain'], s: ['Zirvesi karlı, yüksek', 'High, with snow on its top'], h: 2300, w: 3600, rough: 60 },
}
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t) }
const dice = (i: number, j: number, s: number) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(s + 11, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
/** smooth noise from 0 to 1 */
export function noise2(x: number, y: number, s: number) { const i = Math.floor(x), j = Math.floor(y), a = soft(x - i), b = soft(y - j), p = dice(i, j, s), q = dice(i + 1, j, s), r = dice(i, j + 1, s), t = dice(i + 1, j + 1, s); return p + (q - p) * a + (r - p) * b + (p - q - r + t) * a * b }
/** height of one mountain, `d` away from its ridge, `along` on it */
export function mountAt(o: Obj, x: number, y: number, d: number, along: number) {
  const k = MOUNTS[o.d.look as MountLook] ? o.d.look as MountLook : 'rock', H = o.d.h ?? MOUNTS[k].h, R = (o.d.w ?? MOUNTS[k].w) / 2, q = clamp((o.d.rough ?? MOUNTS[k].rough) / 100), S = o.d.seed ?? 1; if (d >= R) return 0
  const t = clamp(1 - d / R * (1 + q * .7 * noise2(x / (R * .55) + 7, y / (R * .55) + 3, S))), top = 1 - q * .75 * noise2(along / (R * .62) + 5, S * 3.7, S + 1)
  if (k === 'green') return H * top * soft(t)
  if (k === 'cliff') return H * (soft(t * 1.9) * .94 + .06 * soft(t)) * (1 - q * .12 * noise2(x / 520, y / 520, S + 2))
  // crests that branch off the ridge with gullies between them, a coarse and a finer set
  const crest = (f: number, n: number) => 1 - Math.abs(2 * noise2(x / f + n, y / f + n * 2, S + n) - 1), rib = crest(Math.max(420, R * .42), 3), fine = crest(Math.max(300, R * .2), 6)
  return H * top * Math.pow(t, 1.35) * (1 - q * (.62 * (1 - rib) + .3 * (1 - fine)) * (1 - .45 * t))
}
export const mountsOf = (p: Project) => p.base ? [] : p.objs.filter(o => o.t === 'mount' && !o.hidden && (o.d.pts?.length ?? 0) > 0)

/** one picture on the ground; `v`: 0 seen from above, 1 and 2 hung on slopes that face y and x */
export interface MountLay { sh: string; w: Float32Array; v: 0 | 1 | 2; sc: number }
/** what is painted where: the ground of the map on gentle parts, then earth, rock where it is steep, snow high up */
export function mountLays(n: number, cell: number, h: ArrayLike<number>, m: ArrayLike<number>, snowy: ArrayLike<number>, white: boolean, free: ArrayLike<number>): MountLay[] {
  const N = n * n, F = () => new Float32Array(N), grass = F(), dirt = F(), ry = F(), rx = F(), snow = F(), H = (i: number, j: number) => h[clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)]
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const k = j * n + i, mask = clamp((m[k] - 6) / 70) * free[k]; if (!mask) continue
    const gx = (H(i + 1, j) - H(i - 1, j)) / (2 * cell), gy = (H(i, j + 1) - H(i, j - 1)) / (2 * cell), a = Math.atan(Math.hypot(gx, gy)) * 180 / Math.PI + (noise2(i / 3, j / 3, 5) - .5) * 9, worn = noise2(i / 5 + 2, j / 5, 12), rock = clamp((a - 30 - (worn > .6 ? (worn - .6) * 34 : 0)) / 10) * mask
    grass[k] = 255 * mask; dirt[k] = 255 * mask * clamp((a - 21) / 11) * .55; ry[k] = 255 * rock; rx[k] = 255 * rock * soft((Math.abs(gx) / (Math.abs(gx) + Math.abs(gy) + 1e-6) - .3) / .4)
    if (snowy[k] > 0) snow[k] = 255 * mask * clamp((snowy[k] - .26 + (noise2(i / 4, j / 4, 8) - .5) * .25) * 5) * clamp((70 - a) / 16)
  }
  // no hard edge between two grid points: it would show as teeth
  const blur = (w: Float32Array) => { const o = w.slice(), W = (i: number, j: number) => o[clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) w[j * n + i] = W(i, j) * .4 + (W(i - 1, j) + W(i + 1, j) + W(i, j - 1) + W(i, j + 1)) * .15 }; for (const w of [grass, dirt, ry, ry, rx, rx, snow]) blur(w)
  const out: MountLay[] = white ? [{ sh: 'fe/mount_white', w: grass, v: 0, sc: 512 }] : [{ sh: 'fe/mount_dirt', w: dirt, v: 0, sc: 512 }]
  out.push({ sh: 'fe/mount_rock', w: ry, v: 1, sc: 900 }, { sh: 'fe/mount_rockb', w: rx, v: 2, sc: 900 }, { sh: 'fe/mount_snow', w: snow, v: 0, sc: 512 })
  return out.filter(l => l.w.some(v => v > 4))
}
export const mountUv = (l: MountLay, x: number, y: number, z: number): [number, number] => l.v === 0 ? [x / l.sc, -y / l.sc] : [(l.v === 1 ? x : y) / l.sc, -z / l.sc]

// ---- far away
export const FARS: [string, L][] = [['', ['Dağ olmasın', 'No mountains']], ['hills', ['Yeşil tepeler olsun', 'Green hills']], ['peaks', ['Karlı zirveler olsun', 'Snowy peaks']]]
const FARSH: Record<string, string> = { hills: 'austria/ground/grass@ravine1_grass', peaks: 'austria/background/rock@mountain' }
export const farHigh = (p: Project) => !p.base && FARSH[p.env.farm] ? p.env.farmh ?? 3200 : 0
/** Mountains round the whole map that nobody can reach. Every one carries one picture, the way the game does it: wood at the foot, snow in the middle.
 *  `half`: half the playing field, `far`: how far the land goes on, `z`: its level there */
export function farPeaks(p: Project, half: number, far: number, z: number): Patch[] {
  const H = farHigh(p); if (!H || !far) return []
  const sh = p.env.farm === 'hills' && (p.season === 'winter' || /snow/.test(p.terrain.paint[0])) ? 'belgium/ground/snow@1024rough_1' : FARSH[p.env.farm], out: Patch[] = [], look = p.env.farm, one = look === 'peaks', R = Math.min(far * .41, 3400), C = Math.min(half + far - R - 60, half + R + 300), turn = Math.max(8, Math.round(8 * C / (R * 1.25))), seed = p.seed ?? 1, S = 6, N = S * 2
  for (let k = 0; k < turn; k++) {
    const s = (k + (dice(k, 1, seed) - .5) * .35) / turn * 8 * C, e = Math.floor(s / (2 * C)) % 4, u = s - Math.floor(s / (2 * C)) * 2 * C - C, [cx, cy] = [[u, -C], [C, u], [-u, C], [-C, -u]][e], h = H * (.62 + .38 * dice(k, 2, seed)), r = R * (.82 + .18 * dice(k, 3, seed))
    const V = (i: number, j: number): PVert => { const a = i / N * 2 - 1, b = j / N * 2 - 1, x = cx + a * r, y = cy + b * r, d = Math.hypot(a, b) * (1 + .22 * (noise2(a * 2.5 + 4, b * 2.5 + 4, seed + k) - .5) * 2), t = clamp(1 - d), rib = 1 - Math.abs(2 * noise2(a * 3 + 9, b * 3 + 9, seed + k + 40) - 1), up = one ? Math.pow(t, 1.15) * (.74 + .26 * rib) : soft(t) * .45 * (.8 + .2 * rib)
      return [x, y, z - 40 + h * up, one ? (a + 1) / 2 : x / 1024, one ? (1 - b) / 2 : -y / 1024, 255, 255, 255, 255] }
    for (let a = 0; a < N; a += S) for (let b = 0; b < N; b += S) out.push(new Patch(sh, Array.from({ length: S + 1 }, (_, i) => Array.from({ length: S + 1 }, (_, j) => V(a + i, b + j))), 64).up())
  }
  return out
}
