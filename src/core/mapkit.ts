/** The drawing board of the ready maps (readymaps.ts): land, streets, rows of houses, walls that open by themselves where a road
 *  comes through. Everything it leaves behind is an ordinary object, so each house and each bend can be changed afterwards. */
import { newObj, newProject } from './defaults.ts'
import { buildHouse } from './house.ts'
import { sidesOf } from './lean.ts'
import { Brush } from './mapfile.ts'
import { ownChurch, ownHouse } from './ownhouses.ts'
import { PRESET_HOUSES } from './presets.ts'
import { LINES, PRESETS } from './schema.ts'
import type { L, Obj, Project } from './schema.ts'
import { Ground, houseRects, shoreOf } from './world.ts'
export type P2 = [number, number]
type Quad = { x: number; y: number; c: number; s: number; b: [number, number, number, number] }
const mix = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); return ((h ^ h >>> 13) >>> 0) / 4294967296 }
const smooth = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)
/** soft hills: 0..1 */
export function noise(x: number, y: number, seed: number) { const i = Math.floor(x), j = Math.floor(y), a = smooth(x - i), b = smooth(y - j), v = (p: number, q: number) => mix(p * 7919 + seed * 131, q * 104729 + seed); return (v(i, j) * (1 - a) + v(i + 1, j) * a) * (1 - b) + (v(i, j + 1) * (1 - a) + v(i + 1, j + 1) * a) * b }
export function away(x: number, y: number, P: P2[]) { let d = 1e9; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)) } return d }
export const inside = (x: number, y: number, P: P2[]) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r }
const WAIST = 20
/** the plots of the ready maps: the room around the middle, and which way the front looks. What is built on them: ownhouses.ts */
export const STOCK: Record<string, [number, number, number, number, number]> = { carride_8: [-224, -288, 224, 416, 0], carride_20: [-160, -544, 224, -160, 0], carride_19: [-288, -192, 96, 192, 180], carride_11: [-96, -416, 512, 416, 180], carride_21: [-320, -416, 320, 416, 0], carride_23: [-320, -608, 320, 608, 0], carride_18: [-512, -320, 320, 320, 0], carride_6: [-384, -384, 384, 416, 180], carride_7: [-192, -384, 192, 352, 180], carride_9: [-160, -352, 128, 352, 0], carride_16: [-288, -224, 288, 224, 0], carride_17: [-224, -384, 224, 384, 0], pathfinder_1: [-416, -416, 416, 416, 0], pathfinder_3: [-416, -416, 416, 416, 0], pathfinder_4: [-224, -352, 224, 352, 0], pathfinder_5: [-320, -288, 320, 288, 270], brecourt_5: [-224, -416, 224, 416, 0], brecourt_6: [-256, -256, 256, 256, 0], brecourt_7: [-224, -224, 224, 224, 0], brecourt_8: [-256, -544, 256, 544, 0], chateau_6: [-128, -320, 128, 320, 0], powcamp_1: [-224, -288, 224, 288, 180], powcamp_18: [-224, -288, 224, 288, 0], powcamp_19: [-192, -608, 160, 608, 0], powcamp_20: [-320, -608, 320, 608, 0], powcamp_21: [-320, -640, 320, 640, 0], powcamp_22: [-224, -480, 192, 480, 0], powcamp_23: [-160, -480, 160, 480, 0], powcamp_24: [-288, -128, 288, 128, 0], powcamp_5: [-480, -128, 480, 288, 270], powcamp_10: [-192, -416, 160, 352, 0], powcamp_12: [-128, -288, 128, 288, 0], powcamp_14: [-416, -288, 416, 288, 0], powcamp_6: [-288, -128, 288, 128, 0], powcamp_8: [-512, -224, 512, 224, 0], powcamp_11: [-512, -224, 512, 224, 0], pegasusnight_1: [-192, -448, 160, 128, 0], pegasusnight_2: [-320, -352, 320, 256, 0], pegasusnight_3: [-288, -544, 96, 448, 0], pegasusday_1: [-256, -224, 384, 224, 0], pegasusday_2: [-352, -192, 352, 160, 0], burnville_1: [-160, -352, 160, 352, 180], burnville_3: [-160, -256, 192, 256, 180], burnville_4: [-192, -416, 192, 384, 180], burnville_6: [-192, -256, 224, 192, 0], burnville_7: [-128, -224, 160, 224, 0], guard: [-256, -160, 224, 160, 0], bakery: [-224, -192, 224, 128, 0], tomb: [-160, -224, 160, 224, 180], school: [-352, -352, 384, 256, 180], barn: [-224, -160, 224, 96, 0], bank: [-192, -384, 160, 416, 180], ruina: [-192, -256, 192, 224, 0], ruinb: [-192, -192, 192, 192, 0], manor: [-256, -320, 288, 288, 180], broken: [-192, -288, 192, 256, 0], tower: [-128, -160, 128, 96, 0], mghouse: [-192, -160, 192, 160, 0], church: [-224, -512, 224, 512, 0], tankdrivetown_2: [-224, -192, 224, 192, 0], tankdrivetown_3: [-320, -192, 224, 192, 0], tankdrivetown_6: [-320, -320, 320, 320, 0], tankdrivetown_7: [-320, -160, 320, 160, 270], tankdrivetown_8: [-480, -160, 448, 256, 270], tankdrivetown_10: [-384, -352, 384, 352, 0], tankdrivetown_12: [-192, -192, 192, 192, 0], tankdrivetown_13: [-288, -576, 288, 576, 0], tankdrivetown_14: [-192, -192, 192, 192, 0], tankdrivetown_16: [-160, -576, 160, 576, 0], tankdrivetown_17: [-192, -768, 192, 736, 180], tankdrivetown_18: [-128, -448, 224, 448, 180], tankdrivetown_20: [-256, -160, 256, 192, 270], tankdrivetown_21: [-256, -288, 256, 288, 270], redsquare_13: [-352, -352, 352, 352, 270], redsquare_17: [-320, -640, 320, 640, 0], stalingrad_5: [-416, -640, 416, 640, 180], stalingrad_1: [-480, -352, 320, 352, 180], trainstation_2: [-640, -384, 672, 352, 0], trainstation_4: [-448, -448, 416, 384, 0], trainstation_6: [-352, -384, 384, 384, 270], trainstation_15: [-384, -608, 384, 608, 0], trainstation_16: [-416, -448, 416, 448, 180], trainstation_14: [-128, -128, 128, 128, 0], factory_7: [-704, -352, 736, 352, 0], factory_8: [-448, -320, 512, 320, 0], factory_9: [-352, -352, 352, 352, 0], factory_13: [-224, -224, 224, 224, 180], factory_2: [-128, -224, 128, 224, 180], railyard_1: [-736, -384, 736, 384, 0], railyard_6: [-352, -384, 352, 384, 0], railyard_8: [-288, -544, 288, 544, 0], railyard_10: [-384, -256, 384, 224, 0], railyard_12: [-288, -256, 288, 256, 0], railyard_14: [-256, -288, 256, 288, 0], railyard_9: [-128, -160, 32, 32, 0], berlin_25: [-704, -768, 736, 736, 0] }
/** The mixes with their own list of kinds: the pale tree 'fulltreea' is in none of the original missions and looks frosted in the game; the split tree keeps its leaves in winter */
const GRASSY = ['grasstuft', 'grasstuft2', 'grasstuft3'], KINDS: Record<string, string[]> = { leafy: ['tallleafytreenormal', 'tallskinnytreea', 'tallleafytreetall', 'largeheavytreea', 'fullspikeyshrub', 'genericshrub', ...GRASSY], mixed: ['tallleafytreenormal', 'tallskinnytreea', 'largeheavytreea', 'pine', 'tree_tallfir', 'tree_shortspruce', 'genericshrub', 'fullspikeyshrub', ...GRASSY], edge: ['tallleafytreenormal', 'tallskinnytreea', 'largeheavytreea', 'fullspikeyshrub', 'genericshrub', 'roundfullshrub', 'tallshrub'], dead: ['hurtgendeadtree', 'tree_wintertree1', 'brush_gnarly'] }
const BOATS: Record<string, [number, number]> = { ship_yacht1: [24, 34], vehicle_german_yacht_static: [41, 34], vehicle_russian_barge: [11, 46], vehicle_russian_tugboat: [30, 62], vehicle_russian_barge_demolished: [44, 96] }
export class Kit {
  p: Project; en: boolean; seed: number; edge: P2[] = []; quads: { q: Quad; o: Obj }[] = []; roads: { P: P2[]; half: number; src: P2[]; rail?: boolean }[] = []; waters: { P: P2[]; half: number; bank: number }[] = []; yards: { P: P2[]; l: number }[] = []; n = 0
  constructor(en: boolean, title: L, map: string, seed: number, o: { sky: string; winter?: boolean; env?: Record<string, any>; guns: string[] }) {
    this.en = en; this.seed = seed; this.p = newProject(title[en ? 1 : 0], 81); this.p.map = map; this.p.lang = en ? 'en' : 'tr'; this.p.env = { ...this.p.env, ...PRESETS.find(q => q.id === o.sky)!.v, ...o.env }; this.p.start = { ...this.p.start, weapons: o.guns }; if (o.winter) this.p.season = 'winter'
  }
  L = (tr: string, e: string) => this.en ? e : tr
  rnd() { return mix(++this.n, this.seed * 977) }
  add(t: string, x: number, y: number, yaw = 0, d: Record<string, any> = {}, name = '', z = 0): Obj { if (t === 'house' || t === 'building') d = { hollow: 'flat', ...d } /* ready maps are laid out on levelled sites */; const o = newObj(this.p, t, [Math.round(x), Math.round(y), z], ((Math.round(yaw) % 360) + 360) % 360, d, name); this.p.objs.push(o); return o }
  line(t: string, P: P2[], d: Record<string, any>, name = '') { const [x, y] = P[0].map(Math.round), o = this.add(t, x, y, 0, d, name); o.d.pts = P.map(q => [Math.round(q[0]) - x, Math.round(q[1]) - y]); return o }
  // ---- what is where
  /** rounded course of a line, near enough to what the program draws */
  static curve(P: P2[]): P2[] { if (P.length < 3) return P; const r: P2[] = []; for (let i = 0; i + 1 < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < 8; k++) { const t = k / 8, f = (n: 0 | 1) => .5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t); r.push([f(0), f(1)]) } } r.push(P[P.length - 1]); return r }
  quadsOf(o: Obj, R: [number, number, number, number][]): Quad[] { const a = o.yaw * Math.PI / 180; return R.map(b => ({ x: o.p[0], y: o.p[1], c: Math.cos(a), s: Math.sin(a), b })) }
  static corners(q: Quad, m = 0): P2[] { const [a, b, c, d] = q.b; return ([[a - m, b - m], [c + m, b - m], [c + m, d + m], [a - m, d + m]] as P2[]).map(([u, v]) => [q.x + u * q.c - v * q.s, q.y + u * q.s + v * q.c]) }
  /** the course of a road that was drawn before */
  way(P: P2[]) { return this.roads.find(r => r.src === P)?.P ?? Kit.curve(P) }
  inHouse(x: number, y: number, m = 0) { return this.quads.some(({ q }) => { const dx = x - q.x, dy = y - q.y, u = dx * q.c + dy * q.s, v = dy * q.c - dx * q.s; return u > q.b[0] - m && u < q.b[2] + m && v > q.b[1] - m && v < q.b[3] + m }) }
  onRoad(x: number, y: number, m = 0) { return this.roads.some(r => away(x, y, r.P) < r.half + m) }
  inWater(x: number, y: number, m = 0) { return this.waters.some(r => away(x, y, r.P) < r.half + r.bank * .6 + m) }
  free(x: number, y: number, r = 40) { return (!this.edge.length || inside(x, y, this.edge)) && !this.inHouse(x, y, r) && !this.onRoad(x, y, r) && !this.inWater(x, y, r) }
  /** does this footprint touch a house, a road or water? */
  clash(Q: Quad[], m = 28): string {
    for (const q of Q) {
      const A = Kit.corners(q, m), mid: P2[] = []; A.forEach((a, i) => { const b = A[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 48); for (let k = 0; k < n; k++) mid.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]) })
      for (const [x, y] of mid) { if (this.onRoad(x, y, -m + WAIST)) return 'road'; if (this.inWater(x, y, -m + 40)) return 'water'; if (this.edge.length && !inside(x, y, this.edge)) return 'edge' }
      for (const { q: w } of this.quads) { const B = Kit.corners(w), hit = [[q.c, q.s], [-q.s, q.c], [w.c, w.s], [-w.s, w.c]].every(([u, v]) => { const f = (P: P2[]) => { const l = P.map(z => z[0] * u + z[1] * v); return [Math.min(...l), Math.max(...l)] }, a = f(A), b = f(B); return a[0] < b[1] && b[0] < a[1] }); if (hit) return 'house' }
    } return ''
  }
  // ---- land
  bounds(P: P2[], d: Record<string, any> = {}) { this.edge = Kit.curve([...P, P[0]]); return this.line('edge', P, { bend: 60, hill: 240, deco: 'both', thick: 'mid', cards: ['hedge', 'leafy'], trim: true, closed: true, ...(this.p.season ? {} : { own: KINDS.edge }), ...d }, this.L('Harita sınırı', 'Map border')) }
  /** a border that is not a box: half width, half height, how uneven */
  blob(rx: number, ry: number, rough = .12, d: Record<string, any> = {}) { const P: P2[] = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.pow(Math.abs(c) ** 3.2 + Math.abs(s) ** 3.2, 1 / 3.2) * (1 - rough * this.rnd()); P.push([c * rx * k, s * ry * k]) } return this.bounds(P, d) }
  road(P: P2[], line: string, w: number, d: Record<string, any> = {}, name = '') { const o = this.line('road', P, { line, w, ...d }, name); this.roads.push({ src: P, P: d.bend === 0 ? P : Kit.curve(P), half: w / 2 + (d.walk ?? 0) }); return o }
  river(P: P2[], w: number, d: Record<string, any> = {}, name = '') { const o = this.line('river', P, { w, ...d }, name); this.waters.push({ P: d.bend === 0 ? P : Kit.curve(P), half: w / 2, bank: d.bank ?? 120 }); return o }
  bridge(a: P2, b: P2, line: string, w: number, d: Record<string, any> = {}, name = '') { return this.line('bridge', [a, b], { line, w, rail: line === 'stone' ? 'stone' : line === 'steel' ? 'steel' : 'wood', arch: line === 'stone' ? 40 : line === 'wood' ? 10 : 0, ...d }, name) }
  /** hills, and what grows on them. `calm`: places that stay level [x, y, radius] */
  land(o: { amp: number; wide?: number; calm: [number, number, number][]; hills?: [number, number, number, number][]; peaks?: [number, number, number, number][]; look?: 'grass' | 'steppe' | 'city'; stones?: [P2[], number][] }) {
    const T = this.p.terrain, n = T.n, H = (n - 1) * T.cell / 2, S = this.seed, wide = o.wide ?? 1700, W: number[][] = [[], [], [], []], city = o.look === 'city'
    T.paint = [city ? 'normandy/ground/dirt@ground2' : 'normandy/ground/grass@lp_brecort1b', city ? 'russia/ground/brickrubble1_russia' : 'normandy/ground/a_grass1b', 'normandy/ground/dirt_oldpacked', 'normandy/ground/dirt_earthbase', 'fe/ground_cobble']
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = i * T.cell - H, y = j * T.cell - H, k = j * n + i, still = Math.min(1, ...o.calm.map(c => smooth((Math.hypot(x - c[0], y - c[1]) - c[2]) / 1100)))
      let z = still * o.amp * (noise(x / wide + 9, y / wide + 9, S) * .75 + noise(x / 640 + 5, y / 640 + 5, S + 1) * .25); for (const h of o.hills ?? []) z += h[3] * smooth(1 - Math.hypot(x - h[0], y - h[1]) / h[2]); for (const h of o.peaks ?? []) { const t = 1 - Math.hypot(x - h[0], y - h[1]) / h[2]; if (t > 0) z += h[3] * smooth(t * 1.25) * (.72 + .56 * noise(x / 430 + 3, y / 430 + 8, S + 5)) } T.h[k] = Math.round(z)
      const near = Math.min(...this.quads.map(({ q }) => { const dx = x - q.x, dy = y - q.y, u = dx * q.c + dy * q.s, v = dy * q.c - dx * q.s; return Math.hypot(Math.max(q.b[0] - u, 0, u - q.b[2]), Math.max(q.b[1] - v, 0, v - q.b[3])) }), 1e9), g = noise(x / 420, y / 420, S + 2), e = noise(x / 520 + 3, y / 520, S + 3), c = (v: number) => Math.round(255 * Math.max(0, Math.min(1, v)))
      const stone = Math.max(0, ...(o.stones ?? []).map(([P, soft]) => inside(x, y, P) ? 1 : 1 - away(x, y, [...P, P[0]]) / (soft || 1))); W[0][k] = c((g - .42) * 3.2); W[1][k] = c((1 - near / 330) * 1.25 + (g - .62) * (city ? 2 : 1)); W[2][k] = c((e - (o.look === 'steppe' ? .5 : .64)) * 4); W[3][k] = c(stone)
    } T.w = W; if (!o.stones?.length) { T.paint.pop(); W.pop() }
  }
  // ---- buildings
  look(id: string) { return PRESET_HOUSES.find(q => q.id === id)! }
  /** `face`: the way its front looks, in degrees */
  house(id: string, x: number, y: number, face: number, d: Record<string, any> = {}, name = '') { const h = this.look(id); return this.put(h, id, x, y, face, d, name) }
  put(h: { l: L; d: Record<string, any> }, id: string, x: number, y: number, face: number, d: Record<string, any> = {}, name = '') { const o = this.add('house', x, y, face + 90, { ...structuredClone(h.d), seed: 1 + Math.floor(this.rnd() * 199), dkind: 'open', earth: 'flat', ...d }, name || h.l[this.en ? 1 : 0]), bad = this.fit(o, houseRects(o)), Q = this.quadsOf(o, houseRects(o)); if (bad) this.bad.push(`${id} ${x},${y}: ${bad}`); this.quads.push(...Q.map(q => ({ q, o }))); return o }
  bad: string[] = []
  /** moves a building aside until it touches nothing */
  fit(o: Obj, R: [number, number, number, number][]) { const [x, y] = o.p; if (!this.clash(this.quadsOf(o, R))) return ''; for (let r = 40; r <= 680; r += 40) for (let k = 0; k < 16; k++) { const a = k / 8 * Math.PI; o.p[0] = Math.round(x + Math.cos(a) * r); o.p[1] = Math.round(y + Math.sin(a) * r); if (!this.clash(this.quadsOf(o, R))) return '' } o.p[0] = x; o.p[1] = y; return this.clash(this.quadsOf(o, R)) }
  /** one of the map's own buildings, placed by its front like a house */
  bld(b: string, x: number, y: number, face: number, name?: L, d: Record<string, any> = {}) { return this.put(this.own(b), b, x, y, face, d, name ? name[this.en ? 1 : 0] : '') }
  /** the church of the place, its tower towards `face` */
  church(x: number, y: number, face: number, name: L = ['Kilise', 'Church']) { const a = face * Math.PI / 180, h = ownChurch(this.p.map), k = h.d.annex.l / 2; return this.put(h, 'church', x - Math.cos(a) * k, y - Math.sin(a) * k, face, {}, name[this.en ? 1 : 0]) }
  /** the building this map has of its own for a plot, and how much room there is */
  own(b: string) { const R = Kit.turned(STOCK[b], -90 - STOCK[b][4]); const h = ownHouse(this.p.map, b, R[2] - R[0], R[3] - R[1], this.nth++); /* a few wrecks tell the story, a town of nothing else has no streets */ return h.d.rub && ++this.wrecks > 4 ? ownHouse(this.p.map, ['tankdrivetown_16', 'carride_7', 'tankdrivetown_7', 'pegasusnight_1'][this.wrecks % 4], R[2] - R[0], R[3] - R[1], this.nth) : h }
  wrecks = 0
  nth = 0
  static turned(b: ArrayLike<number>, a: number): [number, number, number, number] { const c = Math.round(Math.cos(a * Math.PI / 180)), s = Math.round(Math.sin(a * Math.PI / 180)), X = [b[0] * c - b[1] * s, b[2] * c - b[3] * s], Y = [b[0] * s + b[1] * c, b[2] * s + b[3] * c]; return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)] }
  /** houses side by side along a road. '@name' is a building of the game. side 1: left of its direction, -1: right */
  row(P: P2[], half: number, side: 1 | -1, list: (string | [string, Record<string, any>])[], o: { from?: number; to?: number; gap?: [number, number]; set?: number; d?: Record<string, any>; fence?: string; clean?: boolean } = {}) {
    const C = this.way(P), len: number[] = [0]; for (let i = 1; i < C.length; i++) len.push(len[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); const all = len[len.length - 1], to = o.to ?? all, at = (s: number) => { let i = 1; while (i < C.length - 1 && len[i] < s) i++; const t = (s - len[i - 1]) / (len[i] - len[i - 1] || 1), a = C[i - 1], b = C[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, dx: (b[0] - a[0]) / l, dy: (b[1] - a[1]) / l } }
    let s = o.from ?? 0; const made: Obj[] = []
    for (const e of list) {
      const [id, x] = typeof e === 'string' ? [e, {}] : e, h = id[0] === '@' ? this.own(id.slice(1)) : this.look(id), d = { ...structuredClone(h.d), ...o.d, ...x }, R = houseRects({ d } as Obj), lo = Math.min(...R.map(r => r[0])), hi = Math.max(...R.map(r => r[2])), front = Math.min(...R.map(r => r[1])), [a, b] = side > 0 ? [lo, hi] : [-hi, -lo]
      for (; s + b - a < to; s += 40) {
        const q = at(s - a), nx = -q.dy * side, ny = q.dx * side, back = half + (o.set ?? 40) - front, px = q.x + nx * back, py = q.y + ny * back, face = Math.atan2(-ny, -nx) * 180 / Math.PI, yaw = Math.round(face + 90), t = { p: [Math.round(px), Math.round(py), 0], yaw } as unknown as Obj
        if (this.clash(this.quadsOf(t, R)) || o.clean && !this.empty(this.quadsOf(t, R))) continue
        made.push(this.put(h, id, px, py, face, { ...o.d, ...x })); s += b - a + (o.gap?.[0] ?? 60) + this.rnd() * ((o.gap?.[1] ?? 180) - (o.gap?.[0] ?? 60)); break
      }
    }
    if (o.fence) for (const h of made) this.yard(h, o.fence)
    return made
  }
  /** nothing small stands there either: things, walls, gardens */
  empty(Q: Quad[]) { const hit = (x: number, y: number) => Q.some(q => { const dx = x - q.x, dy = y - q.y, u = dx * q.c + dy * q.s, v = dy * q.c - dx * q.s; return u > q.b[0] - 36 && u < q.b[2] + 36 && v > q.b[1] - 36 && v < q.b[3] + 36 }); return !this.p.objs.some(o => { if (o.t === 'prop' || o.t === 'fx' || o.t === 'block' || o.t === 'rubble') return hit(o.p[0], o.p[1]); if (o.t !== 'wall') return false; const P = o.d.pts as P2[]; return P.some((a, i) => { const b = P[i + 1] ?? a, n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 60)); for (let k = 0; k < n; k++) if (hit(o.p[0] + a[0] + (b[0] - a[0]) * k / n, o.p[1] + a[1] + (b[1] - a[1]) * k / n)) return true; return false }) }) }
  /** more houses wherever a road still has room beside it */
  infill(set: string[], n: number, o: { gap?: [number, number]; fence?: string; set?: number } = {}) { let left = n, i = 0; for (const way of [0, 1]) for (const r of [...this.roads]) for (const side of [1, -1] as const) { if (r.rail || left <= 0) continue; const m = this.row(r.src, r.half, side, [0, 1].map(() => '@' + set[i++ % set.length]), { from: 250 + way * 1500 + this.rnd() * 700, gap: o.gap ?? [260, 700], fence: o.fence, set: o.set ?? 60, clean: true }).length; left -= m } }
  /** a garden behind a house */
  yard(o: Obj, line: string, deep = 420, more = 30) { const a = o.yaw * Math.PI / 180, R = houseRects(o), x0 = Math.min(...R.map(r => r[0])) - more, x1 = Math.max(...R.map(r => r[2])) + more, y0 = Math.min(...R.map(r => r[1])) + 40, y1 = Math.max(...R.map(r => r[3])) + deep, f = (u: number, v: number): P2 => [o.p[0] + u * Math.cos(a) - v * Math.sin(a), o.p[1] + u * Math.sin(a) + v * Math.cos(a)]; const P = [f(x0, y0), f(x0, y1), f(x1, y1), f(x1, y0)]; if (this.yards.some(q => P.some(z => inside(z[0], z[1], q.P)) || q.P.some(z => inside(z[0], z[1], P)))) return; this.yards.push({ P, l: 0 }); this.wall(P, line) }
  /** a wall, fence or hedge. It leaves out roads, houses and water, so every crossing becomes a way through */
  wall(P: P2[], line: string, o: { close?: boolean; h?: number; gaps?: [number, number, number][]; m?: number; over?: boolean } = {}) {
    const Q = o.close ? [...P, P[0]] : P, thick = LINES[line].w / 2; let run: P2[] = []; const out: P2[][] = [], end = () => { if (run.length > 1 && Math.hypot(run[run.length - 1][0] - run[0][0], run[run.length - 1][1] - run[0][1]) > 70 || run.length > 5) out.push(run); run = [] }
    for (let i = 0; i + 1 < Q.length; i++) { const [a, b] = [Q[i], Q[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 24)); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n, no = this.inHouse(x, y, thick + 3) || !o.over && this.onRoad(x, y, (o.m ?? 14) + thick) || this.inWater(x, y, 10) || this.edge.length > 0 && !inside(x, y, this.edge) || (o.gaps ?? []).some(g => Math.hypot(g[0] - x, g[1] - y) < g[2]); if (no) end(); else if (!run.length || Math.hypot(run[run.length - 1][0] - x, run[run.length - 1][1] - y) > 1) run.push([x, y]) } }
    end(); for (const r of out) { const c = r.filter((q, i) => { if (!i || i === r.length - 1) return true; const a = r[i - 1], b = r[i + 1]; return Math.abs((q[0] - a[0]) * (b[1] - q[1]) - (q[1] - a[1]) * (b[0] - q[0])) > 1 }); this.line('wall', c, { line, ...(o.h ? { h: o.h } : LINES[line].h ? { h: LINES[line].h } : {}) }) }
  }
  // ---- things
  prop(model: string, x: number, y: number, yaw = 0, d: Record<string, any> = {}, z = 0) { return this.add('prop', x, y, yaw, { model, ...d }, '', z) }
  /** only where nothing stands */
  thing(model: string, x: number, y: number, yaw = 0, r = 30, d: Record<string, any> = {}) { if (!this.free(x, y, r)) return null; return this.prop(model, x, y, yaw, d) }
  plants(x: number, y: number, w: number, l: number, m: string, dens = 100, d: Record<string, any> = {}) { return this.add('plants', x, y, 0, { mix: m, w, l, dens, seed: 1 + Math.floor(this.rnd() * 98), ...((m === 'dead') === (this.p.season === 'winter') && KINDS[m] ? { own: KINDS[m] } : {}), ...d }) }
  block(x: number, y: number, yaw: number, w: number, l: number, h: number, tex: string, z = 0, d: Record<string, any> = {}, name = '') { return this.add('block', x, y, yaw, { w, l, h, tex, ...d }, name, z) }
  lamps(P: P2[], half: number, step: number, model = 'light_streetlight1on', from = 200) { const C = this.way(P); let s = -from, side = 1; for (let i = 0; i + 1 < C.length; i++) { const [a, b] = [C[i], C[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let k = 0; k < l; k += 20) { s += 20; if (s < step) continue; const t = k / l, nx = -(b[1] - a[1]) / l * side, ny = (b[0] - a[0]) / l * side, x = a[0] + (b[0] - a[0]) * t + nx * (half + 22), y = a[1] + (b[1] - a[1]) * t + ny * (half + 22); if (!this.free(x, y, 8)) continue; this.prop(model, x, y, Math.atan2(-ny, -nx) * 180 / Math.PI, { lit: 'on' }); s = 0; side = -side } } }
  well(x: number, y: number) { const S = 'normandy/walls/rock@normandy_wtorn1', W = 'normandy/trim/wood@trim_beam1'; this.block(x, y, 0, 96, 96, 34, S, 0, { shape: 'round' }, this.L('Kuyu', 'Well')); this.block(x - 42, y, 0, 8, 8, 72, W, 34); this.block(x + 42, y, 0, 8, 8, 72, W, 34); this.block(x, y, 0, 100, 10, 8, W, 106) }
  monument(x: number, y: number, statue = '') { const S = 'normandy/walls/rock@normandy_wtorn1', G = 'normandy/floors/concrete@grayconc1'; this.block(x, y, 0, 280, 280, 10, G, 0, { shape: 'round' }, this.L('Anıt', 'Monument')); this.block(x, y, 0, 180, 180, 12, G, 10, { shape: 'round' }); this.block(x, y, 45, 72, 72, statue ? 64 : 34, S, 22); if (statue) this.prop(statue, x, y, 270, { scale: 1.4 }, 86); else this.block(x, y, 45, 40, 40, 150, G, 56) }
  /** a gun pit of sandbags, open at the back */
  nest(x: number, y: number, yaw: number, gun = '') { const a = yaw * Math.PI / 180, f = (u: number, v: number): P2 => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)], r = gun ? 210 : 92; this.wall([f(-r * .5, -r), f(r * .5, -r), f(r, -r * .45), f(r, r * .45), f(r * .5, r), f(-r * .5, r)], 'sandbag', { m: -400 }); if (gun) this.prop(gun, x, y, yaw); const c = f(-r * .6, r * .4); this.prop('crate_misc1', c[0], c[1], yaw + 12) }
  /** rails on a bed of stones, straight from a to b */
  rails(a: P2, b: P2) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), yaw = Math.atan2(dy, dx) * 180 / Math.PI, nx = -dy / l, ny = dx / l; this.road([a, b], 'dirtroad', 168, { tex: 'global_use/wood@railties', bend: 0 }, this.L('Demiryolu', 'Railway')); this.roads[this.roads.length - 1].rail = true; const n = Math.ceil(l / 1000); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const t = (i + .5) / n; this.block(a[0] + dx * t + nx * 40 * s, a[1] + dy * t + ny * 40 * s, yaw, l / n, 5, 7, 'industrial/metal@railtop') } }
  crates(x: number, y: number, n = 5, set = ['crate_misc1', 'crate_misc2', 'barrel_black1', 'barrel_grey', 'crate_misc1a']) { for (let i = 0; i < n; i++) { const a = this.rnd() * 6.28, r = 30 + this.rnd() * 26 * Math.sqrt(n * 2); this.thing(set[Math.floor(this.rnd() * set.length)], x + Math.cos(a) * r, y + Math.sin(a) * r, this.rnd() * 90, 24) } }
  /** hedges and walls between fields. They open for roads, houses and water, and every now and then for a gate */
  fields(o: { line: string; step?: number; turn?: number; town?: [number, number, number][]; share?: number; bow?: number }) {
    const st = o.step ?? 1150, a = (o.turn ?? 8) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), W = (u: number, v: number): P2 => { const b = o.bow ?? 130, p = u + (noise(u / 900 + 4, v / 900, this.seed + 9) - .5) * 2 * b, q = v + (noise(u / 900, v / 900 + 7, this.seed + 10) - .5) * 2 * b; return [p * c - q * s, p * s + q * c] }
    for (const way of [0, 1]) for (let i = -4; i <= 4; i++) for (let j = -5; j < 5; j++) {
      if (this.rnd() > (o.share ?? .8)) continue; const m = i * st + (way ? st * .3 : 0), P: P2[] = [], g0 = .5 + (this.rnd() - .5) * .5; for (let k = 0; k <= 8; k++) { const t = (j + k / 8) * st; P.push(way ? W(m, t) : W(t, m)) }
      const gate = P[Math.round(g0 * 8)]; if (P.some(q => (o.town ?? []).some(z => Math.hypot(q[0] - z[0], q[1] - z[1]) < z[2]))) continue
      this.wall(P, o.line, { m: 46, gaps: [[gate[0], gate[1], 88]] })
    }
  }
  /** what grows where nothing was built: woods at the rim and on the heights, thickets, orchards behind the houses, hay in the open. No place stays bare */
  wild(o: { wood: string; low?: string; grove?: string; hay?: boolean; dens?: number; grass?: number; tile?: number } ) {
    const T = o.tile ?? 860, N = Math.ceil(5000 / T), dens = (o.dens ?? 100) / 100, low = o.low ?? 'scrub'
    for (let j = -N; j <= N; j++) for (let i = -N; i <= N; i++) {
      const x = i * T + (this.rnd() - .5) * 200, y = j * T + (this.rnd() - .5) * 200; let ok = 0, n = 0; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { n++; if (this.free(x + a * T / 5, y + b * T / 5, 50)) ok++ } if (ok / n < .22) continue
      const rim = away(x, y, this.edge), near = Math.min(...this.quads.map(({ q }) => Math.hypot(q.x - x, q.y - y)), 1e9), v = noise(x / 1500 + 2, y / 1500 + 5, this.seed + 21), size = T * (.9 + this.rnd() * .35)
      if (rim < 620 || v > .6 && near > 700) this.plants(x, y, size, size, o.wood, Math.round(85 * dens))
      else if (near < 760) { this.plants(x, y, size, size, low, Math.round(38 * dens)); if (this.rnd() < .5) this.plants(x, y, size * .6, size * .6, o.grove ?? 'orchard', Math.round(80 * dens)) }
      else if (v > .4) { this.plants(x, y, size, size, low, Math.round(46 * dens)); this.plants(x + 90, y - 60, size * .7, size * .7, o.wood, Math.round(45 * dens)) }
      else { this.plants(x, y, size, size, low, Math.round(24 * dens)); if (o.hay) for (let a = 0; a < 5; a++) this.thing('haystack', x + (a % 3 - 1) * 250 + this.rnd() * 60, y + (a > 2 ? 160 : -140) + this.rnd() * 60, this.rnd() * 360, 90) }
    }
    if (o.grass !== 0) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) this.plants(a * 2150, b * 1900, 4300, 3800, 'meadow', o.grass ?? 20, { round: false })
  }
  /** what people leave beside their houses */
  clutter(set: string[], share = 1) { for (const { q } of [...this.quads]) { if (this.rnd() > share) continue; const C = Kit.corners(q, 44), i = Math.floor(this.rnd() * 4), a = C[i], b = C[(i + 1) % 4], t = .2 + this.rnd() * .6, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, d = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, n = 1 + Math.floor(this.rnd() * 3); for (let k = 0; k < n; k++) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; this.thing(set[Math.floor(this.rnd() * set.length)], x + (b[0] - a[0]) / l * 52 * k, y + (b[1] - a[1]) / l * 52 * k, d + this.rnd() * 24 - 12, 18) } } }
  /** What people have around their houses: stepping stones to the street, and behind the house a vegetable patch, a wood pile, a clothes line,
   *  a place to sit. A shop gets its sign. Only where nothing stands yet. */
  dress(kind: 'farm' | 'town' | 'city' | 'izba' | 'camp' | 'port') {
    const set = { farm: 'patch wood line seat hay trough', town: 'line seat patch wood bins', city: 'bins pile seat', izba: 'wood patch hay line seat', camp: 'bins pile seat', port: 'bins pile line' }[kind].split(' '), W = 'normandy/trim/wood@trim_beam1', B = 'normandy/floors/wood@barnboard1', E = 'normandy/ground/dirt_earthbase', ST = 'normandy/walls/rock@normandy_wtorn1'
    for (const h of this.p.objs.filter(o => o.t === 'house')) {
      if (['none'].includes(h.d.roof) || h.d.style === 'concrete' || h.d.style === 'field') continue
      const a = h.yaw * Math.PI / 180, R = houseRects(h), x0 = -h.d.w / 2, y0 = -h.d.l / 2, y1 = Math.max(...R.map(r => r[3])), at = (u: number, v: number): P2 => [h.p[0] + u * Math.cos(a) - v * Math.sin(a), h.p[1] + u * Math.sin(a) + v * Math.cos(a)], ok = (u: number, v: number, r: number) => { const [x, y] = at(u, v); return this.free(x, y, r) && this.clear(x, y, r) }
      const box = (u: number, v: number, w: number, l: number, hh: number, tex: string, z = 0, turn = 0, d: Record<string, any> = {}) => { const [x, y] = at(u, v); this.block(x, y, h.yaw + turn, w, l, hh, tex, z, d) }, put = (m: string, u: number, v: number, turn = 0) => { const [x, y] = at(u, v); this.prop(m, x, y, h.yaw + turn) }
      // stepping stones from the door to the road
      const n = Math.max(1, Math.floor((h.d.w - 40) / 112)), door = Object.entries((h.d.bays ?? {}) as Record<string, number>).find(([k, v]) => k.startsWith('0-0-') && v === 2), u0 = -h.d.w / 2 + ((door ? +door[0].slice(4) : n >> 1) + .5) * h.d.w / n
      if (!h.d.annex || h.d.annex.side !== 0) for (let i = 0; i < 6; i++) { const v = y0 - 34 - i * 50, [x, y] = at(u0, v); if (this.onRoad(x, y, 20) || !this.free(x, y, 8) || !this.clear(x, y, 14)) break; box(u0 + this.rnd() * 10 - 5, v, 44 + this.rnd() * 12, 34, 3, ST, 0, this.rnd() * 14 - 7) }
      // two things behind the house, side by side
      const from = Math.floor(this.rnd() * set.length), spots = [x0 + h.d.w * .24, x0 + h.d.w * .76]; let did = 0
      for (let k = 0; k < set.length && did < 2; k++) {
        const u = spots[did], v = y1 + 120, t = set[(from + k) % set.length]; if (!ok(u, v, 74)) { if (k > 2) did++; continue }
        if (t === 'patch') { box(u, v, 150, 104, 7, E); for (const [p, q] of [[-79, 0], [79, 0]]) box(u + p, v + q, 8, 112, 12, W); for (const q of [-56, 56]) box(u, v + q, 166, 8, 12, W); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) put('genericshrub', u - 48 + i * 48, v - 24 + j * 48, i * 70 + j * 130) }
        if (t === 'wood') { put('obstacle_woodcord', u, v); box(u + 74, v + 34, 26, 26, 22, W, 0, 20, { shape: 'round' }) }
        if (t === 'line') { for (const s of [-1, 1]) box(u + s * 66, v, 6, 6, 82, W); box(u, v, 132, 2, 2, W, 78); for (let i = 0; i < 3; i++) box(u - 40 + i * 40, v, 30, 2, 34 + i % 2 * 8, 'normandy/walls/plaster@basewall_common2', 44 - i % 2 * 8) }
        if (t === 'seat') { box(u, v, 72, 40, 4, B, 28); for (const s of [-1, 1]) { box(u + s * 28, v, 6, 32, 28, W); box(u, v + s * 40, 76, 14, 4, B, 16); for (const q of [-1, 1]) box(u + q * 28, v + s * 40, 6, 10, 16, W) } }
        if (t === 'hay') put('haystack', u, v, this.rnd() * 360)
        if (t === 'trough') { box(u, v, 100, 34, 5, ST); for (const s of [-1, 1]) { box(u + s * 47, v, 6, 34, 24, ST); box(u, v + s * 15, 100, 5, 24, ST) } }
        if (t === 'bins') { put('barrel_black1', u - 26, v); put('barrel_grey', u + 8, v + 12, 40); put('crate_misc1', u + 52, v - 6, 12) }
        if (t === 'pile') { put('crate_misc2', u - 30, v, 6); put('crate_misc1', u + 26, v + 4, -9); put('crate_misc1a', u, v + 46, 30) }
        did++
      }
    }
  }
  /** Which houses one can walk into: those with a trade of their own first, then well spread from the middle outwards, until the ways inside
   *  are used up (the game knows 2048 points on a map). The others are locked and only have a front; "Can be entered" in the panel opens them. */
  /** what the houses may cost, see lean.ts */ rich = 88000
  settle(room = 430, sides = this.rich) {
    // houses stand close together here: with the light of an open field their shaded fronts would be black
    const e = this.p.env; e.amb = Math.round(Math.max(.3, e.amb * 1.7) * 100) / 100; if (e.sunpitch < 44) e.sunpitch = 44
    const H = this.p.objs.filter(o => o.t === 'house'), F = H.filter(o => !o.d.noin && !o.d.rub && o.d.roof !== 'none'), c = H.reduce((s, o) => [s[0] + o.p[0] / H.length, s[1] + o.p[1] / H.length], [0, 0]), open: Obj[] = [], left = new Set(F)
    // a closed house costs the map compiler a third of an open one
    const cost = new Map(H.map(o => { const h = buildHouse(o, false), t = o.yaw % 90 ? .6 : 0; return [o, { ways: h.nodes.length + h.covers.length * .5, sides: [...h.prims, ...h.doors.flatMap(d => d.prims)].reduce((s, b) => s + (b instanceof Brush ? sidesOf(b, t) : 0), 0) }] as const })); for (const o of H) sides -= cost.get(o)!.sides * (left.has(o) ? .33 : 1)
    const worth = (o: Obj) => Math.min(1500, ...open.map(q => Math.hypot(q.p[0] - o.p[0], q.p[1] - o.p[1]))) - Math.hypot(o.p[0] - c[0], o.p[1] - c[1]) * .4 + (o.d.use === 'church' ? 5000 : ['family', 'home', 'office', 'store', 'garage'].includes(o.d.use) ? 0 : 500) - cost.get(o)!.sides / 12
    while (left.size) { const o = [...left].sort((a, b) => worth(b) - worth(a))[0], n = cost.get(o)!, s = n.sides * .67; left.delete(o); if (n.ways <= room && (s <= sides || open.length < 4)) { room -= n.ways; sides -= s; open.push(o) } else o.d.noin = true }
    return open.length
  }
  /** no thing or wall within r */
  clear(x: number, y: number, r: number) { return !this.p.objs.some(o => { if (o.t === 'house' || o.t === 'plants' || o.t === 'road' || o.t === 'river' || o.t === 'edge' || o.t === 'bridge') return false; const P = (o.d.pts as P2[] | undefined) ?? [[0, 0]]; if (P.length > 1) return away(x - o.p[0], y - o.p[1], P) < r + 8; return Math.hypot(o.p[0] - x, o.p[1] - y) < r + Math.min(60, Math.max(+o.d.w || 20, +o.d.l || 20) / 2) }) }
  /** boats lie on the water, not on the bed: how far the keel is under the middle of the model, and how deep it goes */
  afloat() { const g = new Ground(this.p); for (const o of this.p.objs) { const m = String(o.d.model ?? o.d.m ?? ''), k = Object.entries(BOATS).find(([n]) => m === n); if (!k) continue; const q = shoreOf(g, o.p[0], o.p[1]); if (!q || q.d > 0) continue; const s = o.d.scale ?? 1; o.p[2] = Math.round(q.s - g.at(o.p[0], o.p[1]) + (k[1][0] - k[1][1]) * s) } }
  start(x: number, y: number, yaw: number) { this.afloat(); if (!inside(x, y, this.edge)) this.bad.push('start outside'); this.add('player', x, y, yaw) }
}
