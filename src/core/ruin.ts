/** Wreckage: heaps of rubble with beams, burnt floors, fires and smoke, for houses, ready buildings and on their own. */
import { Patch, box, prism } from './mapfile.ts'
import type { Brush, V3 } from './mapfile.ts'
import type { Field, L, Obj } from './schema.ts'
import type { Placed } from './world.ts'
export interface Fire { p: V3; fx: string; every: number }
export interface Ruin { prims: Brush[]; marks: Patch[]; props: Placed[]; fires: Fire[]; lights: { p: V3; power: number; color: string }[]; heaps: { x: number; y: number; z: number; r: number }[] }
export const noRuin = (): Ruin => ({ prims: [], marks: [], props: [], fires: [], lights: [], heaps: [] })
export const RUBBLE: Record<string, { l: L; sh: string }> = {
  brick: { l: ['Tuğla moloz', 'Brick rubble'], sh: 'russia/ground/brick@rubble1_russia' }, stone: { l: ['Taş moloz', 'Stone rubble'], sh: 'normandy/ground/rock@rubble_dirty2a' }, grey: { l: ['Beton moloz', 'Concrete rubble'], sh: 'normandy/ground/gravel@pavlov_rubble' },
  ash: { l: ['Kül', 'Ash'], sh: 'russia/ground/dirt@stalinash_dark' }, snow: { l: ['Karlı moloz', 'Snowy rubble'], sh: 'belgium/ground/rock@rubble_2asnow' },
}
export const BURNT = 'global_use/wood@burnedwood1_solid', MARK = 'fe/burnmark'
/** effects that look right when they are repeated, as the original missions do */
export const FIRES: Record<string, [string, number]> = { small: ['fire/firesmall', .4], mid: ['fire/tinybon', .3], big: ['fire/fireheavysmoke', .3] }
export const SMOKES: Record<string, [string, number]> = { light: ['smoke/dawnville_smoke2', .4], heavy: ['smoke/dawnville_smoke3', .3] }
const sm: [string, L][] = [['none', ['Yok', 'None']], ['light', ['Hafif', 'Light']], ['heavy', ['Yoğun, kara', 'Thick and black']]]
export const RUINF: Field[] = [
  { k: 'rub', l: ['Odalarda enkaz', 'Rubble in the rooms'], f: 'range', def: 0, min: 0, max: 3 },
  { k: 'rubm', l: ['Enkaz türü', 'Kind of rubble'], f: 'sel', def: '', opts: [['', ['Duvara uygun', 'To match the walls']], ...Object.entries(RUBBLE).map(([k, v]) => [k, v.l] as [string, L])], show: d => d.rub > 0 || d.dkind === 'blocked' },
  { k: 'burn', l: ['Yanık izi', 'Burn marks'], f: 'sel', def: 'none', opts: [['none', ['Yok', 'None']], ['some', ['Yer yer', 'Here and there']], ['full', ['Bütün zemin yanmış', 'Whole floor burnt']]] },
  { k: 'hfire', l: ['İçeride kaç yer yansın', 'Fires inside'], f: 'range', def: 0, min: 0, max: 8 }, { k: 'hfk', l: ['Ateşin boyu', 'Size of the fires'], f: 'sel', def: 'mid', opts: [['small', ['Küçük', 'Small']], ['mid', ['Orta', 'Medium']], ['big', ['Büyük, dumanlı', 'Big, with smoke']]], show: d => d.hfire > 0 },
  { k: 'hsmoke', l: ['Tüten duman', 'Rising smoke'], f: 'sel', def: 'none', opts: sm }, { k: 'hoff', l: ['Senaryo yakana kadar sönük', 'Not burning until the scenario lights it'], f: 'bool', def: false, show: d => d.hfire > 0 || d.hsmoke && d.hsmoke !== 'none' },
]
export const RUBF: Field[] = [
  { k: 'mat', l: ['Tür', 'Kind'], f: 'sel', def: 'brick', opts: Object.entries(RUBBLE).map(([k, v]) => [k, v.l] as [string, L]) },
  { k: 'w', l: ['En', 'Width'], f: 'range', def: 160, min: 40, max: 800, step: 8 }, { k: 'l', l: ['Boy', 'Length'], f: 'range', def: 128, min: 40, max: 800, step: 8 }, { k: 'h', l: ['Yükseklik', 'Height'], f: 'range', def: 34, min: 6, max: 240, step: 2 },
  { k: 'beams', l: ['İçinde kiriş, tahta, taş', 'Beams, planks, stones'], f: 'bool', def: true }, { k: 'burn', l: ['Yanmış, çevresi kara', 'Burnt, black around'], f: 'bool', def: false },
  RUINF[3], RUINF[4], RUINF[5], RUINF[6], { k: 'seed', l: ['Diziliş (değiştir)', 'Arrangement (change)'], f: 'range', def: 7, min: 1, max: 200, adv: true },
]
export const rng = (s: number) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
/** a heap: three rings of uneven height, always convex pieces; base: how far it reaches below z */
export function pile(out: Ruin, x: number, y: number, z: number, rx: number, ry: number, h: number, mat: string, R: () => number, o: { beams?: boolean; burnt?: boolean; base?: number } = {}) {
  const sh = (RUBBLE[mat] ?? RUBBLE.brick).sh, n = Math.max(rx, ry) > 150 ? 12 : 8, z0 = z - (o.base ?? 0), ring = (k: number, a: number, b: number, j: number) => Array.from({ length: n }, (_, i) => { const w = (i + (j ? .3 * (R() - .5) : 0)) / n * Math.PI * 2, q = k * (1 - j + 2 * j * R()); return [x + Math.cos(w) * rx * q, y + Math.sin(w) * ry * q, z + a + (b - a) * R()] as V3 })
  const c: V3 = [x + rx * .12 * (R() - .5), y + ry * .12 * (R() - .5), z + h], A = ring(.5, h * .5, h * .85, .1), B = ring(.95, o.base ? -7 : 1, o.base ? -4 : Math.min(3, h * .3), .05), tri = (a: V3, b: V3, d: V3) => out.prims.push(prism([[a[0], a[1]], [b[0], b[1]], [d[0], d[1]]], Math.min(z0, z - .5), [a[2], b[2], d[2]], sh))
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri(c, A[i], A[j]); tri(A[i], B[i], B[j]); tri(A[i], B[j], A[j]) }
  out.heaps.push({ x, y, z, r: Math.max(rx, ry) })
  if (o.beams === false) return
  const put = (m: string, k: number, up: number, tilt: number) => { const w = R() * Math.PI * 2; out.props.push({ model: m, p: [x + Math.cos(w) * rx * k, y + Math.sin(w) * ry * k, z + up], ang: [(R() - .5) * 2 * tilt, Math.round(R() * 360), (R() - .5) * 16], scale: 1, solid: false }) }
  const big = Math.min(rx, ry) > 44; for (let i = 0; i < (big ? 2 + Math.floor(rx * ry / 9000) : 1) && i < 7; i++) put(o.burnt || R() < .35 ? 'wood_largebeam_burned' : 'wood_largebeam', big ? .3 : .1, h * .8 + 2, 22)
  for (let i = 0; i < 3; i++) put(i % 2 ? 'gib_woodplank' : 'wood_plank2', .5, h * .6 + 2, 14); for (let i = 0; i < 3; i++) put('gib_brick', .7, h * .45 + 1, 10)
}
/** soot on a floor */
export function floorMark(x: number, y: number, z: number, w: number, l: number): Patch { return new Patch(MARK, [0, 1].map(i => [0, 1].map(j => [x + (i - .5) * w, y + (j - .5) * l, z, i, j, 255, 255, 255, 255] as any)), 8).up() }
export function addFire(out: Ruin, p: V3, kind: string) { const [fx, every] = FIRES[kind] ?? FIRES.mid; out.fires.push({ p, fx, every }); if (out.lights.length < 6) out.lights.push({ p: [p[0], p[1], p[2] + 40], power: kind === 'small' ? 110 : kind === 'big' ? 240 : 170, color: '#ff9a4a' }) }
export function addSmoke(out: Ruin, p: V3, kind: string) { const s = SMOKES[kind]; if (s) out.fires.push({ p, fx: s[0], every: s[1] }) }
/** heap, burnt patch, fires and smoke of a rubble object, around 0,0,0 */
export function rubbleParts(o: Obj): Ruin {
  const out = noRuin(), d = o.d, R = rng((d.seed ?? 7) * 331), rx = d.w / 2, ry = d.l / 2; pile(out, 0, 0, 0, rx, ry, d.h, d.mat, R, { beams: d.beams !== false, burnt: d.burn, base: 20 }); if (d.burn) out.marks.push(floorMark(0, 0, 1.5, d.w * 2.4, d.l * 2.4))
  for (let i = 0; i < (d.hfire ?? 0); i++) { const w = i * 2.4 + R(), k = i ? .3 + R() * .35 : 0; addFire(out, [Math.cos(w) * rx * k, Math.sin(w) * ry * k, d.h * (1 - k) + 2], d.hfk) } addSmoke(out, [0, 0, d.h + 6], d.hsmoke); return out
}
/** the same for a building of the game: its own path points show where the rooms are. box: x0, y0, x1, y1 */
export function buildingRuin(o: Obj, box: number[], nodes: V3[]): Ruin {
  const out = noRuin(), d = o.d; if (!(d.rub || d.hfire || d.burn && d.burn !== 'none' || d.hsmoke && d.hsmoke !== 'none')) return out
  const R = rng((d.seed ?? 7) * 577), I = nodes.filter(n => n[0] > box[0] + 60 && n[0] < box[2] - 60 && n[1] > box[1] + 60 && n[1] < box[3] - 60), pick: V3[] = [], L = [...I]
  while (L.length) { const [n] = L.splice(Math.floor(R() * L.length), 1); if (pick.every(q => Math.abs(q[2] - n[2]) > 60 || Math.hypot(q[0] - n[0], q[1] - n[1]) > 110)) pick.push(n) }
  const spots = pick.slice(0, (d.rub ?? 0) * 3); for (const n of spots) pile(out, n[0], n[1], n[2], 38 + R() * 10, 36 + R() * 10, 12 + R() * 14, d.rubm || 'grey', R, { burnt: d.burn !== 'none' })
  if (d.burn && d.burn !== 'none') pick.slice(0, d.burn === 'full' ? 16 : 6).forEach((n, i) => out.marks.push(floorMark(n[0], n[1], n[2] + .6 + i * .02, 130, 130)))
  for (let i = 0; i < (d.hfire ?? 0) && pick.length; i++) { const n = pick[pick.length - 1 - i % pick.length]; addFire(out, [n[0], n[1], n[2] + 4], d.hfk) }
  addSmoke(out, [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2, Math.max(0, ...nodes.map(n => n[2])) + 130], d.hsmoke); return out
}
/** what fills a blocked doorway; only the clip stops the player, so nobody climbs over */
export const plug = (a: V3, b: V3, z0: number, z1: number) => box(Math.min(a[0], b[0]), Math.min(a[1], b[1]), z0, Math.max(a[0], b[0]), Math.max(a[1], b[1]), z1, 'common/clip')
