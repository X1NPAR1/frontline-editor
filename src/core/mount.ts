/** Mountains: heights that are added to the drawn ground, what they look like, and the ones far behind the border. */
import { Patch } from './mapfile.ts'
import type { PVert } from './mapfile.ts'
import type { Obj, Project } from './schema.ts'

export type MountLook = 'green' | 'rock' | 'cliff' | 'snow'
type L = [string, string]
/** ready kinds: height, width at the foot, how rugged */
export const MOUNTS: Record<MountLook, { l: L; s: L; h: number; w: number; rough: number }> = {
  green: { l: ['Yeşil tepe', 'Green hill'], s: ['Yumuşak yamaç, üstünde ağaç, ot ve taş', 'Gentle slopes with trees, weeds and stones'], h: 480, w: 2800, rough: 30 },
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
/** what grows on a mountain */
export const GROWN: [string, L][] = [['', ['Boş kalsın', 'Nothing']], ['grass', ['Çim, ot ve taş', 'Grass, weeds and stones']], ['few', ['Biraz ağaç ve çalı', 'A few trees and bushes']], ['mid', ['Ağaçlık', 'Many trees']], ['wood', ['Orman', 'A wood']]]
export const mountsOf = (p: Project) => p.base ? [] : p.objs.filter(o => o.t === 'mount' && !o.hidden && (o.d.pts?.length ?? 0) > 0)

/** one picture on the ground; `v`: 0 seen from above, 1 and 2 hung on slopes that face y and x */
export interface MountLay { sh: string; w: Float32Array; v: 0 | 1 | 2; sc: number }
/** what is painted where: the ground of the map on gentle parts, then earth, rock where it is steep, snow high up */
export function mountLays(n: number, cell: number, h: ArrayLike<number>, m: ArrayLike<number>, snowy: ArrayLike<number>, white: boolean, free: ArrayLike<number>, stony?: ArrayLike<number> | null): MountLay[] {
  const N = n * n, F = () => new Float32Array(N), grass = F(), dirt = F(), ry = F(), rx = F(), snow = F(), stone = F(), slab = F(), H = (i: number, j: number) => h[clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)]
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const k = j * n + i, mask = clamp((m[k] - 6) / 70) * free[k]; if (!mask) continue
    const gx = (H(i + 1, j) - H(i - 1, j)) / (2 * cell), gy = (H(i, j + 1) - H(i, j - 1)) / (2 * cell), a = Math.atan(Math.hypot(gx, gy)) * 180 / Math.PI + (noise2(i / 3, j / 3, 5) - .5) * 9, worn = noise2(i / 5 + 2, j / 5, 12), rock = clamp((a - 30 - (worn > .6 ? (worn - .6) * 34 : 0)) / 10) * mask
    grass[k] = 255 * mask; dirt[k] = 255 * mask * clamp((a - 21) / 11) * (stony?.[k] ? .14 : .55); ry[k] = 255 * rock; rx[k] = 255 * rock * soft((Math.abs(gx) / (Math.abs(gx) + Math.abs(gy) + 1e-6) - .3) / .4)
    // a planted hill is not one green cloth: slabs of rock look out of the grass, with stones and earth round them
    if (stony?.[k]) { const s = noise2(i / 3.1 + 4, j / 3.1, 21), q = noise2(i / 2.2, j / 2.2 + 9, 22); slab[k] = 255 * mask * stony[k] * clamp((s - .62) * 7); stone[k] = 210 * mask * stony[k] * clamp((s - .48) * 5 + (q - .74) * 5); dirt[k] = Math.max(dirt[k], 70 * mask * stony[k] * clamp((s - .56) * 5)) }
    if (snowy[k] > 0) snow[k] = 255 * mask * clamp((snowy[k] - .26 + (noise2(i / 4, j / 4, 8) - .5) * .25) * 5) * clamp((70 - a) / 16)
  }
  // no hard edge between two grid points: it would show as teeth
  const blur = (w: Float32Array) => { const o = w.slice(), W = (i: number, j: number) => o[clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) w[j * n + i] = W(i, j) * .4 + (W(i - 1, j) + W(i + 1, j) + W(i, j - 1) + W(i, j + 1)) * .15 }; for (const w of [grass, dirt, ry, ry, rx, rx, snow, stone]) blur(w)
  const out: MountLay[] = white ? [{ sh: 'fe/mount_white', w: grass, v: 0, sc: 512 }] : [{ sh: 'fe/mount_dirt', w: dirt, v: 0, sc: 512 }]
  out.push({ sh: 'fe/ground_stones', w: stone, v: 0, sc: 384 }, { sh: 'fe/ground_rock', w: slab, v: 0, sc: 512 }, { sh: 'fe/mount_rock', w: ry, v: 1, sc: 900 }, { sh: 'fe/mount_rockb', w: rx, v: 2, sc: 900 }, { sh: 'fe/mount_snow', w: snow, v: 0, sc: 512 })
  return out.filter(l => l.w.some(v => v > 4))
}
export const mountUv = (l: MountLay, x: number, y: number, z: number): [number, number] => l.v === 0 ? [x / l.sc, -y / l.sc] : [(l.v === 1 ? x : y) / l.sc, -z / l.sc]

// ---- far away
export const FARS: [string, L][] = [['', ['Dağ olmasın', 'No mountains']], ['hills', ['Yeşil tepeler', 'Green hills']], ['forest', ['Ormanlık dağlar', 'Wooded mountains']], ['rocky', ['Kayalık dağlar', 'Rocky mountains']], ['cliffs', ['Dik uçurumlar', 'Steep cliffs']], ['peaks', ['Karlı zirveler', 'Snowy peaks']], ['snowrock', ['Karlı kayalıklar', 'Snowy crags']], ['snowwood', ['Karlı ormanlar', 'Snowy woods']]]
export const FARN: [string, L][] = [['few', ['Az', 'Few']], ['', ['Orta', 'Medium']], ['many', ['Çok', 'Many']]]
/** how high a kind gets, how steep it is, how much wood grows there, and from which slope on it is rock */
const FARK: Record<string, { f: number; ribs: number; wood: number; rock: number; bare: number; snow?: boolean; flat?: boolean }> = {
  hills: { f: .45, ribs: .1, wood: .42, rock: 38, bare: .74 }, forest: { f: .72, ribs: .25, wood: .85, rock: 47, bare: .82 }, rocky: { f: 1, ribs: .6, wood: .3, rock: 20, bare: .6 },
  cliffs: { f: .8, ribs: .16, wood: .32, rock: 23, bare: .7, flat: true }, snowrock: { f: 1.1, ribs: .6, wood: .22, rock: 33, bare: .72, snow: true }, snowwood: { f: .72, ribs: .25, wood: .85, rock: 52, bare: .86, snow: true },
}
const PEAK = 'austria/background/rock@mountain', FARGRASS = 'austria/ground/grass@ravine1_grass', FARSNOW = 'belgium/ground/snow@1024rough_1'
export const farHigh = (p: Project) => !p.base && (FARK[p.env.farm] || p.env.farm === 'peaks') ? p.env.farmh ?? 3200 : 0
/** kinds on which trees can stand */
export const farWoods = (k: string) => !!FARK[k]
const white = (p: Project) => !!FARK[p.env.farm]?.snow || p.season === 'winter' || /snow/.test(p.terrain.paint[0])
/** ranges that go all round the map, one behind the other: a net of rings, the first one next to the field */
interface Belt { n: number; m: number; at: [number, number, number][]; rock: Float32Array; stone: Float32Array; dirt: Float32Array; H: number }
function farBelt(p: Project, half: number, far: number, z: number): Belt | null {
  const k = FARK[p.env.farm], H0 = farHigh(p); if (!k || !H0 || !far) return null
  const H = H0 * k.f, seed = p.seed ?? 1, d0 = 160, d1 = far - 60, few = p.env.farn === 'few', many = p.env.farn === 'many', side = Math.max(12, Math.min(40, Math.round(2 * half / 330))), n = side * 4, m = Math.max(7, Math.min(16, Math.round((d1 - d0) / 520)))
  const RID = few ? [[.7, .34, 1]] : many ? [[.24, .22, .36], [.52, .26, .68], [.83, .28, 1]] : [[.33, .28, .45], [.76, .32, 1]]
  const crest = (x: number, y: number, f: number, q: number) => 1 - Math.abs(2 * noise2(x / f + q, y / f + q * 2, seed + q) - 1), S = 7168 / Math.max(3072, far)
  const high = (x: number, y: number) => {
    const v = (Math.max(Math.abs(x), Math.abs(y)) - half - d0) / (d1 - d0); let sum = 0
    RID.forEach(([c, w, a], r) => { const wob = (noise2(x * S / 2600 + r * 9, y * S / 2600, seed + r) - .5) * .2, t = clamp(1 - Math.abs(v - c - wob) / w), up = (k.flat ? .62 : few ? .3 : .42) + (k.flat ? .38 : few ? .7 : .58) * noise2(x * S / 1700 + 3 + r * 5, y * S / 1700, seed + 10 + r), form = k.flat ? soft(t * 2.4) * .88 + .12 * t : k.ribs > .5 ? Math.pow(t, 1.2) : soft(t), rib = 1 - k.ribs * (.62 * (1 - crest(x * S, y * S, 1150, 3)) + .38 * (1 - crest(x * S, y * S, 560, 6))) * (1 - .35 * t); sum += (a * up * form * rib) ** 4 })
    return H * Math.pow(sum, .25) * soft(v * 9)
  }
  const at: Belt['at'] = [], N = n * (m + 1), rock = new Float32Array(N), stone = new Float32Array(N), dirt = new Float32Array(N), h0 = half
  for (let i = 0; i <= m; i++) for (let j = 0; j < n; j++) {
    const e = Math.floor(j / side), u = (j % side) / side * 2 - 1, [a, b] = [[u, -1], [1, u], [-u, 1], [-1, -u]][e], R = h0 + d0 + (d1 - d0) * i / m, q = i * n + j, x = a * R, y = b * R, up = high(x, y), g = 130, sl = Math.atan(Math.hypot(high(x + g, y) - high(x - g, y), high(x, y + g) - high(x, y - g)) / (2 * g)) * 180 / Math.PI + (dice(i, j, seed + 5) - .5) * 8, worn = noise2(x / 1300 + 5, y / 1300, seed + 21), foot = clamp(up / H * 8)
    at.push([x, y, z - 40 + up]); rock[q] = 255 * foot * clamp((sl - k.rock) / 9 + clamp((worn - k.bare) * 6) * .7); stone[q] = 130 * foot * clamp((noise2(x / 800, y / 800 + 4, seed + 22) - .68) * 5) * (k.snow ? .5 : 1); dirt[q] = 120 * foot * clamp((sl - k.rock + 3) / 9 + (worn - k.bare + .05) * 4)
  }
  return { n, m, at, rock, stone, dirt, H }
}
/** Mountains round the whole map that nobody can reach. `half`: half the playing field, `far`: how far the land goes on, `z`: its level there */
export function farPeaks(p: Project, half: number, far: number, z: number): Patch[] {
  const H = farHigh(p); if (!H || !far) return []
  if (p.env.farm === 'peaks') return peaks(p, half, far, z, H)
  const B = farBelt(p, half, far, z)!, out: Patch[] = [], snow = white(p), { n, m, at } = B
  const lay = (sh: string, lift: number, w: Float32Array | null, uv: (v: [number, number, number]) => [number, number]) => { for (let i = 0; i < m; i += 8) for (let j = 0; j < n; j += 8) { const I = Math.min(m, i + 8), J = Math.min(n, j + 8); let any = !w; const rows = Array.from({ length: I - i + 1 }, (_, a) => Array.from({ length: J - j + 1 }, (_, b) => { const q = (i + a) * n + (j + b) % n, v = at[q], al = w ? Math.round(w[q]) : 255; if (al > 8) any = true; return [v[0], v[1], v[2] + lift, ...uv(v), 255, 255, 255, al] as PVert })); if (any) out.push(new Patch(sh, rows, 64).up()) } }
  // one picture hung on slopes that face y, one on those that face x: nothing is stretched
  const gx = new Float32Array(B.rock.length), gy = new Float32Array(B.rock.length); at.forEach((v, q) => { const east = Math.abs(v[0]) > Math.abs(v[1]) ? 1 : 0; gx[q] = B.rock[q] * east; gy[q] = B.rock[q] })
  const own = p.terrain.paint[0]; /* the grass of the map itself goes on up the hills */ lay(snow ? FARSNOW : /grass/.test(own) && !own.startsWith('fe/') ? own : FARGRASS, 0, null, v => [v[0] / 768, -v[1] / 768]); if (!snow) lay('fe/mount_dirt', 2, B.dirt, v => [v[0] / 700, -v[1] / 700])
  lay('fe/ground_stones', 3, B.stone, v => [v[0] / 520, -v[1] / 520]); lay('fe/mount_rock', 4, gy, v => [v[0] / 1500, -v[2] / 1500]); lay('fe/mount_rockb', 5, gx, v => [v[1] / 1500, -v[2] / 1500])
  return out
}
/** rows of flat trees on those mountains, seen from the map only */
export function farTrees(p: Project, half: number, far: number, z: number, cards: Record<string, { sh: string; h: number; w: number }>, col: [number, number, number] = [255, 255, 255]): Patch[] {
  if (p.env.fart === false) return []; const B = farBelt(p, half, far, z); if (!B) return []
  const k = FARK[p.env.farm], seed = p.seed ?? 1, { n, m, at } = B, run = white(p) ? ['snowwood', 'snowwood', 'snowfirs'] : k.f > .5 ? ['bocage', 'pinewall', 'leafy'] : ['leafy', 'bocage', 'leafy'], one = white(p) ? ['snowtree', 'copse'] : ['oak', 'oak2', 'grove'], out: Patch[] = []
  const put = (c: { sh: string; h: number; w: number }, a: number[], b: number[], size: number, up0 = 1, up1 = 1) => { const h = Math.hypot(b[0] - a[0], b[1] - a[1]) / c.w * size, dx = b[0] - a[0], dy = b[1] - a[1], C = [...col, 255], rows = [0, 1].map(up => [a, b].map((v, i) => [v[0], v[1], v[2] - 24 + up * h * (i ? up1 : up0), i, 1 - up, ...C] as PVert)); if (dy * a[0] - dx * a[1] < 0) rows.reverse(); out.push(new Patch(c.sh, rows, 64)) }
  const deep = k.wood > .6 ? 2 : 1
  for (let i = 0; i < m; i++) for (let s = 0; s < deep; s++) for (let j = 0; j < n; j++) {
    const V = (q: number) => { const a = at[i * n + q % n], b = at[(i + 1) * n + q % n]; return s ? [0, 1, 2].map(e => (a[e] + b[e]) / 2) : a }, a = V(j), b = V(j + 1), next = at[(i + 1) * n + j][2], here = at[i * n + j][2], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, r = Math.max(B.rock[i * n + j], B.rock[i * n + (j + 1) % n]); if (next < here - 60 && (!i || at[(i - 1) * n + j][2] > here)) continue
    if (r > 190 || a[2] < z - 34 && i > 0 && k.wood < .6) continue; const G = (q: number) => { const c = at[i * n + (q + n) % n], e = at[i * n + (q + 1) % n]; return noise2((c[0] + e[0]) / 3000 + 8, (c[1] + e[1]) / 3000, seed + 71) < k.wood * .72 + .12 }, grown = G(j), len = Math.hypot(b[0] - a[0], b[1] - a[1]), L = (t: number) => a.map((v, e) => v + (b[e] - v) * t)
    if (grown) { const c = cards[run[Math.floor(noise2(x / 5200 + 3, y / 5200, seed + 72)*.999 * run.length)]], cnt = Math.max(1, Math.round(len / (430 * c.w))); /* a wood gets lower towards its end instead of being cut off */ const l0 = G(j - 1), r0 = G(j + 1), U = (t: number) => (l0 ? 1 : .4 + .6 * soft(t * (r0 ? 1.2 : 2.2))) * (r0 ? 1 : .4 + .6 * soft((1 - t) * (l0 ? 1.2 : 2.2))) * (t > 0 && t < 1 ? .84 + .16 * dice(i * 9 + Math.round(t * cnt), j, seed + 73) : 1); for (let q = 0; q < cnt; q++) put(c, L(q / cnt), L((q + 1) / cnt), 1, U(q / cnt), U((q + 1) / cnt)) }
    else if (dice(i + s * 50, j, seed + 74) < .3) { const c = cards[one[Math.floor(dice(i, j, seed + 75) * one.length)]], t = .1 + .5 * dice(j, i, seed + 76), w = Math.min(.4, 330 * c.w / len); put(c, L(t), L(t + w), 1) }
  }
  return out
}
/** mountains with one picture each, the way the game does it: wood at the foot, snow in the middle */
function peaks(p: Project, half: number, far: number, z: number, H0: number): Patch[] {
  const out: Patch[] = [], seed = p.seed ?? 1, S = 6, N = S * 2, R0 = Math.min(far * .41, 3400), C0 = Math.min(half + far - R0 - 60, half + R0 + 300)
  const row = (R: number, C: number, H: number, off: number, sd: number, dense: number) => {
    const turn = Math.max(8, Math.round(8 * C / (R * dense)))
    for (let k = 0; k < turn; k++) {
      const s = ((k + off + (dice(k, 1, sd) - .5) * .35) / turn * 8 * C + 8 * C) % (8 * C), e = Math.floor(s / (2 * C)) % 4, u = s - Math.floor(s / (2 * C)) * 2 * C - C, [cx, cy] = [[u, -C], [C, u], [-u, C], [-C, -u]][e], h = H * (.62 + .38 * dice(k, 2, sd)), r = R * (.82 + .18 * dice(k, 3, sd))
      const V = (i: number, j: number): PVert => { const a = i / N * 2 - 1, b = j / N * 2 - 1, d = Math.hypot(a, b) * (1 + .22 * (noise2(a * 2.5 + 4, b * 2.5 + 4, sd + k) - .5) * 2), t = clamp(1 - d), rib = 1 - Math.abs(2 * noise2(a * 3 + 9, b * 3 + 9, sd + k + 40) - 1); return [cx + a * r, cy + b * r, z - 40 + h * Math.pow(t, 1.15) * (.74 + .26 * rib), (a + 1) / 2, (1 - b) / 2, 255, 255, 255, 255] }
      for (let a = 0; a < N; a += S) for (let b = 0; b < N; b += S) out.push(new Patch(PEAK, Array.from({ length: S + 1 }, (_, i) => Array.from({ length: S + 1 }, (_, j) => V(a + i, b + j))), 64).up())
    }
  }
  if (p.env.farn === 'few') { row(R0, C0, H0, 0, seed, 1.25); return out }
  // a lower range in front, the high one behind it
  const many = p.env.farn === 'many', r = R0 * .62; row(R0, half + far - R0 - 60, H0, 0, seed, many ? .85 : 1.1); row(r, half + r + 60, H0 * .5, .5, seed + 300, many ? .95 : 1.3); return out
}
