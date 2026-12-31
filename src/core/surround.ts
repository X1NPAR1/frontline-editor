/** Lays out the surroundings of a map by itself: worn ground at the houses, verges along the roads, groves, bushes, hedges, small things.
 *  It goes by what stands on the map already and leaves all of it alone. What it adds are ordinary things that can be changed one by one. */
import { areaOf, inArea } from './area.ts'
import { newObj } from './defaults.ts'
import { Kit, away, inside, noise } from './mapkit.ts'
import type { P2 } from './mapkit.ts'
import type { L, Obj, Project } from './schema.ts'
import { edgeOf, houseDoors, houseRects, linePts } from './world.ts'
import type { Footprint } from './world.ts'

export type SurLook = 'village' | 'farm' | 'wood' | 'town' | 'war'
export interface SurOpt { look: SurLook | ''; much: 0 | 1 | 2; seed: number; /** worn and mixed ground */ ground: boolean; /** grass, weeds and bushes */ low: boolean; trees: boolean; things: boolean; /** hedges and fences between fields and round gardens */ fence: boolean; /** only here: x, y, radius */ at?: [number, number, number] }
export const SURLOOKS: [SurLook | '', L, L][] = [
  ['', ['Program seçsin', 'Let the program choose'], ['Haritandaki evlere ve yollara bakar', 'Goes by your houses and roads']],
  ['village', ['Köy', 'Village'], ['Bahçeler, meyve ağaçları, evlerin yanında sandık ve varil', 'Gardens, fruit trees, crates and barrels at the houses']],
  ['farm', ['Çiftlik ve tarla', 'Farm and fields'], ['Çalı çitli tarlalar, saman yığınları', 'Fields between hedges, haystacks']],
  ['wood', ['Orman', 'Forest'], ['Sık ağaçlar, aralarda açıklık', 'Dense trees with clearings']],
  ['town', ['Kasaba', 'Town'], ['Az yeşil, sokak lambaları, taş ve toprak zemin', 'Little green, street lamps, stone and earth']],
  ['war', ['Savaş yeri', 'War zone'], ['Yıkıntı, ölü ağaç, çıplak toprak', 'Rubble, dead trees, bare earth']],
]
export const SURDEF: SurOpt = { look: '', much: 1, seed: 1, ground: true, low: true, trees: true, things: true, fence: false }
const clamp = (v: number) => Math.max(0, Math.min(1, v)), white = (p: Project) => p.season === 'winter' || /snow/.test(p.terrain.paint[0])
/** which look fits what is there */
export function surLook(p: Project): SurLook {
  const O = p.objs.filter(o => !o.hidden && !o.d.auto), n = O.filter(o => o.t === 'house' || o.t === 'building').length, stone = O.filter(o => o.t === 'road' && /stone|kerb/.test(o.d.line ?? '')).length, wreck = O.filter(o => o.t === 'rubble' || o.t === 'building' && /ruin/.test(o.d.b ?? '')).length
  return wreck > 3 && wreck > n / 3 ? 'war' : n > 7 && stone ? 'town' : n > 3 ? 'village' : n ? 'farm' : 'wood'
}
/** still as the program left it: moved or changed by hand it belongs to the author */
export const untouched = (o: Obj) => !!o.d.auto && !o.locked && o.d.auto === mark(o)
const mark = (o: Obj) => { const { auto: _a, ...d } = o.d; let h = 7; for (const c of JSON.stringify([o.p, o.yaw, o.hidden ?? false, d])) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return 's' + (h >>> 0).toString(36) }
/** takes away what the program laid out, everywhere or only in one place */
export function unsurround(p: Project, at?: SurOpt['at']): Project {
  const gone = (o: Obj) => untouched(o) && (!at || Math.hypot(o.p[0] - at[0], o.p[1] - at[1]) < at[2]), objs = p.objs.filter(o => !gone(o)), T = p.terrain, auto = (T.auto ?? []).filter(i => i < T.w.length); let terrain = T
  if (auto.length) { if (at) { const H = (T.n - 1) * T.cell / 2; terrain = { ...T, w: T.w.map((w, l) => auto.includes(l) ? w.map((v, k) => Math.hypot(k % T.n * T.cell - H - at[0], Math.floor(k / T.n) * T.cell - H - at[1]) < at[2] ? 0 : v) : w) } } else { const { auto: _a, ...rest } = T; terrain = { ...rest, paint: T.paint.filter((_, i) => !auto.includes(i - 1)), w: T.w.filter((_, i) => !auto.includes(i)) } } }
  return objs.length === p.objs.length && terrain === T ? p : { ...p, objs, terrain }
}
/** the drawing board of the ready maps, laid over a map that exists */
class Over extends Kit {
  busy: [number, number, number][] = []; walls: P2[][] = []; green: Obj[] = []; at?: SurOpt['at']; real: Kit['roads'] = []
  constructor(p: Project, seed: number, foot?: Footprint, at?: SurOpt['at']) {
    super(p.lang === 'en', ['', ''], p.map, seed, { sky: 'noon', guns: [] }); this.p = p; this.at = at
    const by = new Map(p.objs.map(o => [o.id, o])), e = edgeOf(p), H = (p.terrain.n - 1) * p.terrain.cell / 2 - 120; let E = e ? linePts(e) as P2[] : []; if (E.length < 3) E = [[-H, -H], [H, -H], [H, H], [-H, H]]; this.edge = [...E, E[0]]
    for (const o of p.objs) {
      if (o.hidden) continue
      if (o.t === 'house') this.quads.push(...this.quadsOf(o, houseRects(o)).map(q => ({ q, o }))); else if (o.t === 'building') this.quads.push(...this.quadsOf(o, [foot?.(o) ?? [-300, -300, 300, 300]]).map(q => ({ q, o })))
      else if (['block', 'water', 'rubble'].includes(o.t)) this.quads.push(...this.quadsOf(o, [[-o.d.w / 2, -o.d.l / 2, o.d.w / 2, o.d.l / 2]]).map(q => ({ q, o })))
      else if (o.t === 'road' || o.t === 'bridge' || o.t === 'trench') { const P = linePts(o) as P2[]; if (P.length > 1) { const r = { P, src: P, half: o.d.w / 2 + (o.d.walk ?? 0), rail: o.t === 'bridge' }; this.roads.push(r); if (o.t === 'road') this.real.push(r) } }
      else if (o.t === 'river') { const P = linePts(o) as P2[]; if (o.d.fill) { const xs = P.map(q => q[0]), ys = P.map(q => q[1]); this.lakes.push([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), [...P, P[0]] as any, o.d.bank ?? 120] as any) } else if (P.length > 1) this.waters.push({ P, half: o.d.w / 2, bank: o.d.bank ?? 120 }) }
      else if (o.t === 'wall') { let P = linePts(o) as P2[]; if (o.d.closed && P.length > 2) P = [...P, P[0]]; if (P.length > 1) this.walls.push(P) }
      else if (o.t === 'plants') this.green.push(o)
      else if (o.t === 'zone' || o.t === 'battle' || o.t === 'alarm' || o.t === 'coverzone' || o.t === 'edge' || o.t === 'border' || o.t === 'mount') { /* one may stand in them */ }
      else { this.busy.push([o.p[0], o.p[1], o.t === 'vehicle' || o.t === 'vwp' || o.t === 'flak' ? 230 : o.t === 'player' ? 190 : o.t === 'prop' ? 60 : 100]); for (const l of o.d.links ?? []) { const q = by.get(l.to); if (q) { const P: P2[] = [[o.p[0], o.p[1]], [q.p[0], q.p[1]]]; this.roads.push({ P, src: P, half: o.t === 'vwp' ? 130 : 45, rail: true }) } } }
    }
  }
  lakes: any[] = []
  wall_(x: number, y: number) { return Math.min(1e9, ...this.walls.map(P => away(x, y, P))) }
  inWater(x: number, y: number, m = 0) { return super.inWater(x, y, m) || (this.lakes ?? []).some(q => x > q[0] - q[5] && x < q[2] + q[5] && y > q[1] - q[5] && y < q[3] + q[5] && (inside(x, y, q[4]) || away(x, y, q[4]) < q[5] * .6 + m)) }
  free(x: number, y: number, r = 40) { return (!this.at || Math.hypot(x - this.at[0], y - this.at[1]) < this.at[2]) && super.free(x, y, r) && !this.busy.some(b => Math.hypot(b[0] - x, b[1] - y) < b[2] + r) && !this.walls.some(P => away(x, y, P) < r + 14) }
  /** a thing that is really put down keeps the next one off */
  add(t: string, x: number, y: number, yaw = 0, d: Record<string, any> = {}, name = '', z = 0): Obj { const o = newObj(this.p, t, [Math.round(x), Math.round(y), z], ((Math.round(yaw) % 360) + 360) % 360, d, name); this.p.objs.push(o); this.made.push(o); if (t === 'prop') this.busy.push([o.p[0], o.p[1], /hay|tree/.test(d.model) ? 95 : 26]); if (t === 'rubble') this.busy.push([o.p[0], o.p[1], 150]); return o }
  made: Obj[] = []
  inEdge(a: P2) { return inside(a[0], a[1], this.edge) }
  /** crates and barrels at the walls of these houses, never in front of a door */
  litter(own: Kit['quads'], set: string[], share: number) { for (const { o } of own) if (o.t === 'house') for (const [a, b] of houseDoors.at(o)) { const f = o.yaw * Math.PI / 180, l = Math.hypot(a, b) || 1, u = a + a / l * 70, v = b + b / l * 70; this.busy.push([o.p[0] + u * Math.cos(f) - v * Math.sin(f), o.p[1] + u * Math.sin(f) + v * Math.cos(f), 85]) } const all = this.quads; for (const z of own) { this.quads = [z]; const free = this.free; this.free = (x, y, r = 40) => { const h = this.quads; this.quads = all; const ok = free.call(this, x, y, r); this.quads = h; return ok }; this.clutter(set, share); this.free = free } this.quads = all }
  sown(x: number, y: number) { return this.green.some(o => inArea(o, x, y)) }
  near(x: number, y: number) { return Math.min(1e9, ...this.quads.map(({ q }) => { const dx = x - q.x, dy = y - q.y, u = dx * q.c + dy * q.s, v = dy * q.c - dx * q.s; return Math.hypot(Math.max(q.b[0] - u, 0, u - q.b[2]), Math.max(q.b[1] - v, 0, v - q.b[3])) })) }
  /** a patch with a natural outline. It draws back where something stands */
  patch(x: number, y: number, r: number, mix: string, dens: number, pad: number, own?: string[]): boolean {
    const P: P2[] = [], turn = this.rnd() * 6.3; for (let i = 0; i < 14; i++) { const a = turn + i / 14 * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), most = r * (.62 + .55 * noise(c * 1.4 + x / 700, s * 1.4 + y / 700, this.seed + 31)); let k = 0; while (k < most && this.free(x + c * (k + 40), y + s * (k + 40), pad)) k += 40; P.push([x + c * Math.max(30, k), y + s * Math.max(30, k)]) }
    const q = areaOf(P); if (!q || q.w < 150 || q.l < 150) return false; this.plants(q.p[0], q.p[1], q.w, q.l, mix, dens, { area: q.area, round: false, ...(own ? { own } : {}) }); return true
  }
  /** strips of grass along a line, on both of its sides */
  verge(P: P2[], from: number, wide: number, dens: number, own: string[]) {
    const len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const all = len.at(-1)!, at = (s: number) => { let i = 1; while (i < P.length - 1 && len[i] < s) i++; const l = len[i] - len[i - 1] || 1, t = (s - len[i - 1]) / l, a = P[i - 1], b = P[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l] }
    for (const side of [1, -1]) for (let s = 40; s < all - 120; s += 1500) { const e = Math.min(all - 40, s + 1500), I: P2[] = [], O: P2[] = []; for (let k = 0; k <= 8; k++) { const q = at(s + (e - s) * k / 8), w = from + wide * (.55 + .7 * noise(q[0] / 260, q[1] / 260, this.seed + 33)); I.push([q[0] - q[3] * side * from, q[1] + q[2] * side * from]); O.push([q[0] - q[3] * side * w, q[1] + q[2] * side * w]) } const m = O[4]; if (this.at && Math.hypot(m[0] - this.at[0], m[1] - this.at[1]) > this.at[2] || !inside(m[0], m[1], this.edge)) continue; const R = areaOf([...I, ...O.reverse()]); if (R) this.plants(R.p[0], R.p[1], R.w, R.l, 'meadow', dens, { area: R.area, round: false, own }) }
  }
}
const GRASS = ['grasstuft', 'grasstuft2', 'grasstuft3'], BUSH = ['genericshrub', 'fullspikeyshrub', 'roundfullshrub', ...GRASS], LEAF = ['tallleafytreenormal', 'tallskinnytreea', 'largeheavytreea', 'tallleafytreetall', 'fullspikeyshrub', 'genericshrub', ...GRASS], FRUIT = ['tallleafytreetall', 'tree_towntree2'], DEAD = ['hurtgendeadtree', 'highsplittree', 'brush_gnarly'], SNOWY = ['tree_winter_firhighbranch', 'tree_winter_pine', 'tree_winter_shortpine', 'tree_shortspruce_winter']
export function surround(p0: Project, opt: SurOpt, foot?: Footprint): Project {
  if (p0.base) return p0; const q = unsurround(p0, opt.at), p: Project = { ...q, objs: [...q.objs] }, look = opt.look || surLook(p), snow = white(p), k = new Over(p, 100 + opt.seed, foot, opt.at), m = [.6, 1, 1.5][opt.much], T = p.terrain, n = T.n, H = (n - 1) * T.cell / 2, X = (i: number) => i * T.cell - H
  const S = k.seed, own = [...k.quads.filter(z => z.o.t === 'house' || z.o.t === 'building').reduce((a, z) => a.has(z.o.id) ? a : a.set(z.o.id, z), new Map<string, typeof k.quads[0]>()).values()].filter(z => !opt.at || Math.hypot(z.q.x - opt.at[0], z.q.y - opt.at[1]) < opt.at[2]), leaf = snow ? SNOWY : look === 'war' ? DEAD : LEAF
  if (opt.fence && look !== 'wood' && look !== 'war') {
    const line = snow ? 'snowfence' : look === 'farm' ? 'hedge' : 'fence', before = k.made.length; if (look !== 'farm') for (const { o } of own) if (k.rnd() < .7 && !k.walls.some(P => away(o.p[0], o.p[1], P) < 700)) k.yard(o, line, 380 + k.rnd() * 160)
    if (look === 'farm') k.fields({ line, share: .5 * m, town: own.map(z => [z.q.x, z.q.y, 620] as [number, number, number]) })
    // a hedge does not run through what stands there already
    const bad = (o: Obj) => (linePts(o) as P2[]).some((a, i, P) => { const b = P[i + 1]; if (!b) return !k.inEdge(a) ; const c = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 48)); for (let j = 0; j <= c; j++) if (!k.free(a[0] + (b[0] - a[0]) * j / c, a[1] + (b[1] - a[1]) * j / c, 6)) return true; return false }); const drop = new Set(k.made.slice(before).filter(bad)); p.objs = p.objs.filter(o => !drop.has(o)); k.made = k.made.filter(o => !drop.has(o)); for (const o of k.made) if (o.t === 'wall') k.walls.push(linePts(o) as P2[])
  }
  if (opt.things) {
    const set = look === 'war' ? ['crate_misc1', 'barrel_grey', 'crate_misc2'] : ['crate_misc1', 'barrel_black1', 'crate_misc2', 'barrel_grey', 'barrel_green1', 'crate_misc1a'], all = k.quads; k.litter(own, set, [.6, 1, 1][opt.much]); if (opt.much) k.litter(own, set, opt.much > 1 ? 1 : .5); k.quads = all
    if (look === 'farm' && !snow) for (let i = 0; i < 5 * m; i++) for (let t = 0; t < 12; t++) { const x = (k.rnd() - .5) * 2 * H, y = (k.rnd() - .5) * 2 * H; if (k.near(x, y) < 420 || !k.free(x, y, 320)) continue; const a = k.rnd() * 3; for (let j = 0; j < 4 + k.rnd() * 3; j++) { const u = (j % 3 - 1) * 250, v = j > 2 ? 160 : -120; k.thing('haystack', x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a), k.rnd() * 360, 90) } break }
    if (look === 'town') for (const r of k.real) if (!opt.at) k.lamps(r.P, r.half, 760 / m, 'light_streetlight1on')
    if (look === 'war') for (const { q: z } of own) for (let i = 0; i < 2 * m; i++) { const a = k.rnd() * 6.3, d = Math.hypot(z.b[2] - z.b[0], z.b[3] - z.b[1]) / 2 + 60 + k.rnd() * 160, x = z.x + Math.cos(a) * d, y = z.y + Math.sin(a) * d, w = 130 + k.rnd() * 110; if (k.free(x, y, w * .6)) k.add('rubble', x, y, k.rnd() * 360, { mat: 'brick', w: Math.round(w), l: Math.round(w * .7), h: 26 + Math.round(k.rnd() * 26), seed: 1 + Math.floor(k.rnd() * 99) }) }
  }
  // ---- what grows: first the trees where they belong, then bushes and weeds between them
  const spots: P2[] = []; { const st = look === 'wood' ? 620 : 760; for (let y = -H + 200; y < H - 100; y += st) for (let x = -H + 200; x < H - 100; x += st) { const a = x + (k.rnd() - .5) * st * .8, b = y + (k.rnd() - .5) * st * .8; if (k.free(a, b, 70) && !k.sown(a, b)) spots.push([a, b]) } }
  const share = { village: .6, farm: .34, wood: .92, town: .3, war: .4 }[look]
  for (const [x, y] of spots) {
    const v = noise(x / 1300 + 2, y / 1300 + 5, S + 21), rim = away(x, y, k.edge), near = k.near(x, y), r = 210 + k.rnd() * 190, wooded = rim < 560 || v < share * (near < 420 ? look === 'village' ? .8 : .55 : 1)
    if (opt.trees && wooded && near > 170) k.patch(x, y, r * (look === 'wood' ? 1.35 : 1), 'leafy', Math.round((look === 'wood' ? 100 : 78) * m), 60, near < 800 && look === 'village' && !snow && k.rnd() < .5 ? FRUIT : leaf)
    else if (opt.low && !snow && k.rnd() < .75 * m) k.patch(x, y, r * 1.1, 'scrub', Math.round((look === 'town' ? 40 : 62) * m), 34, look === 'war' ? GRASS : BUSH)
  }
  if (opt.low && !snow) { for (const r of k.real) k.verge(r.P, r.half + 8, 110, Math.round((look === 'town' ? 45 : 85) * m), GRASS); if (look !== 'town') for (const P of k.walls.slice(0, 40)) k.verge(P, 16, 60, Math.round(80 * m), GRASS) }
  // ---- the ground, on layers of its own
  if (opt.ground) {
    const names = snow && p.season !== 'winter' ? ['fe/ground_snowleaf', 'fe/ground_trodden', 'fe/ground_snowrough'] : look === 'town' || look === 'war' ? ['normandy/ground/a_grass1b', 'normandy/ground/dirt_oldpacked', 'russia/ground/brickrubble1_russia'] : ['normandy/ground/a_grass1b', 'normandy/ground/dirt_oldpacked', 'normandy/ground/dirt_earthbase'], paint = [...T.paint], W = T.w.map(w => w), auto = [...T.auto ?? []], mine: number[] = []
    for (const sh of names) { let l = auto.find(i => paint[i + 1] === sh); if (l === undefined) { l = paint.length - 1; paint.push(sh); W.push(new Array(n * n).fill(0)); auto.push(l) } else W[l] = W[l].slice(); mine.push(l) }
    const hand = T.w.filter((_, i) => !(T.auto ?? []).includes(i)), c = (v: number) => Math.round(255 * clamp(v))
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = X(i), y = X(j), d = j * n + i, away_ = opt.at ? clamp((opt.at[2] - Math.hypot(x - opt.at[0], y - opt.at[1])) / 260) : 1; if (!away_) continue
      const f = away_ * hand.reduce((a, w) => a * (1 - Math.min(255, w[d] || 0) / 255), 1), near = k.near(x, y), road = Math.min(1e9, ...k.real.map(r => away(x, y, r.P) - r.half)), g = noise(x / 430, y / 430, S + 2), e = noise(x / 540 + 3, y / 540, S + 3), h = noise(x / 170, y / 170, S + 4), war = look === 'war' ? .22 : look === 'town' ? .12 : 0
      W[mine[0]][d] = c(Math.max(W[mine[0]][d] / 255 * (opt.at ? 1 : 0), f * (g - .4) * 2.6 * clamp(near / 260) * (look === 'war' ? .5 : 1)))
      W[mine[1]][d] = c(Math.max(W[mine[1]][d] / 255 * (opt.at ? 1 : 0), f * Math.max((1 - near / 230) * 1.2 * (.6 + .6 * h), (1 - road / 130) * .8 * (.45 + .8 * h), (e - .6 + war) * 3.4)))
      W[mine[2]][d] = c(Math.max(W[mine[2]][d] / 255 * (opt.at ? 1 : 0), f * (h * .55 + e * .55 - .74 + war) * 4))
    }
    p.terrain = { ...T, paint, w: W, auto }
  }
  for (const o of k.made) o.d = { ...o.d, auto: '' }; for (const o of k.made) o.d.auto = mark(o); return p
}
