/** Buildings that come with the program and not from the game: two windmills, a water mill and the end of a stream. They behave like the ready buildings. */
import { Brush, T0, box, cross, dot, planeOf, prism, sub } from './mapfile.ts'
import type { Ent, Prim, V3 } from './mapfile.ts'
import type { BuildingDef } from './assets.ts'
import type { Piece } from './bsp.ts'
import { WATERMILL, WEIR } from './ownparts.ts'
import type { Raw } from './ownparts.ts'
type P2 = [number, number]
const W = 'normandy/walls/', STONE = W + 'rock@ext_stonewall1a', PLASTER = W + 'plaster@ext_stuccowall1a', INNER = W + 'plaster@basewall_common2a', EDGE = W + 'rock@churchwall1', SHINGLE = 'normandy/roof/wood@shingles1', BOARD = 'normandy/floors/wood@barnboard1', PLANK = 'normandy/floors/wood@barnboard1rd', BEAM = 'normandy/trim/wood@trim_beam1', STRIP = 'normandy/trim/wood@trim_strip1', GRIND = W + 'rock@oldrock', SILL = 'global_use/concrete@sidewalk_trimmoss', GLASS = 'normandy/windows/glass_nosight@window1a', DOOR = 'normandy/doors/wood@wooddoor1', COBBLE = 'normandy/floors/rock@fresh_cobble', DARK = 'industrial/metal@blackpipe', ROPE = 'normandy/trim/concrete@trim_dark'
/** a brush between two outlines with the same number of corners; every face looks outward by itself */
export function loft(a: V3[], b: V3[], sh: string | ((i: number) => string), cap: [string, string] = [typeof sh === 'string' ? sh : sh(0), typeof sh === 'string' ? sh : sh(0)]): Brush {
  const all = [...a, ...b], c = [0, 1, 2].map(i => all.reduce((s, v) => s + v[i], 0) / all.length) as V3
  const face = (v: V3[], s: string) => { let p = [v[0], v[1], v[2]] as [V3, V3, V3]; const [n, d] = planeOf(p); if (dot(n, c) > d) p = [p[0], p[2], p[1]]; return { p, sh: s, t: T0() } }
  const flat = (v: V3[]) => { for (let i = 2; i < v.length; i++) if (Math.hypot(...cross(sub(v[i], v[0]), sub(v[1], v[0]))) > 1) return [v[0], v[1], v[i]]; return null }
  const F = [face(a, cap[0]), ...(flat(b) ? [face(flat(b)!, cap[1])] : [])]
  a.forEach((p, i) => { const j = (i + 1) % a.length, q = flat([p, a[j], b[j], b[i]].filter((v, k, L) => L.findIndex(w => Math.hypot(w[0] - v[0], w[1] - v[1], w[2] - v[2]) < .01) === k)); if (q) F.push(face(q, typeof sh === 'string' ? sh : sh(i))) })
  return new Brush(F)
}
const ring = (n: number, r: number, z: number, cx = 0, cy = 0): V3[] => Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * 2 * Math.PI; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z] })
/** a flat outline standing upright: x and z, from y0 to y1 */
const upright = (P: P2[], y0: number, y1: number, sh: string) => loft(P.map(q => [q[0], y0, q[1]]), P.map(q => [q[0], y1, q[1]]), sh)
const door = (x0: number, x1: number, y: number, z: number, h: number): Ent => ({ k: { classname: 'script_brushmodel', targetname: 'fe_stockdoor', spawnflags: '1' }, prims: [box(x0, y - 2, z, x1, y + 2, z + h, BOARD), box(x0, y + 2, z + 14, x1, y + 3, z + 20, STRIP), box(x0, y + 2, z + h - 20, x1, y + 3, z + h - 14, STRIP), box(x0 - 4, y - 4, z + 44, x0 + 4, y + 4, z + 52, 'common/origin')] })
const model = (m: string, o: V3, yaw = 0): Ent => ({ k: { classname: 'misc_model', model: 'xmodel/' + m, origin: o.join(' '), angles: `0 ${yaw} 0` }, prims: [] })
const lamp = (o: V3): Ent[] => [model('light_lantern_on', o), { k: { classname: 'light', origin: `${o[0]} ${o[1]} ${o[2] - 16}`, light: '70', _color: '1 .78 .5' }, prims: [] }]
const node = (x: number, y: number, z: number): Piece['nodes'][0] => ({ cls: 'node_pathnode', o: [x, y, z], yaw: 0 })
/** four sails around an axle that looks to -y */
function sails(y: number, z: number, len: number, turn: number): Brush[] {
  const out: Brush[] = [], arm = (a: number) => { const c = Math.cos(a), s = Math.sin(a), at = (l: number, w: number): P2 => [l * c - w * s, z + l * s + w * c], bar = (l0: number, l1: number, w0: number, w1: number, y0: number, y1: number, sh: string) => out.push(upright([at(l0, w0), at(l1, w0), at(l1, w1), at(l0, w1)], y0, y1, sh))
    bar(10, len, -4, 4, y - 5, y + 3, BEAM); bar(len * .2, len, 40, 43, y - 4, y - 1, STRIP); bar(len * .2, len, 22, 24, y - 4, y - 1, STRIP)
    const n = Math.round(len * .8 / 24); for (let i = 0; i <= n; i++) { const l = len * .2 + (len * .8 - 3) * i / n; bar(l, l + 3, 4, 40, y - 4, y - 1, STRIP) } }
  for (let i = 0; i < 4; i++) arm(turn + i * Math.PI / 2)
  out.push(upright(ring(8, 14, 0).map(v => [v[0], z + v[1]] as P2), y - 9, y + 5, BEAM)); return out
}
const stones = (x: number, y: number, z: number, r: number): Brush[] => [loft(ring(12, r, z, x, y), ring(12, r, z + 14, x, y), GRIND), loft(ring(12, r - 4, z + 14.5, x, y), ring(12, r - 4, z + 28, x, y), SILL)]
/** a round tower of stone and plaster with a turning cap */
function tower(): Piece {
  const B: Prim[] = [], n = 12, R = 156, I = 140, F = 12, C = 148, O = ring(n, R, 0), N = ring(n, I, 0), D = 2 /* this side looks to +y */
  B.push(loft(ring(n, R + 6, -90), ring(n, R + 6, 6), STONE, [STONE, SILL]), loft(ring(n, I - .5, 6), ring(n, I - .5, F), COBBLE))
  const wall = (i: number, a: V3[], z0: number, z1: number, sh: string) => B.push(loft(a.map(v => [v[0], v[1], z0]), a.map(v => [v[0], v[1], z1]), k => k === 0 ? sh : k === 2 ? INNER : STONE, [STONE, STONE]))
  for (let i = 0; i < n; i++) {
    const a = O[i], b = O[(i + 1) % n], c = N[(i + 1) % n], d = N[i]
    if (i !== D) { wall(i, [a, b, c, d], 6, C, STONE); continue }
    const y0 = a[1], y1 = d[1], w = 27 // the side lies along x: a on the right, b on the left
    wall(i, [a, [w, y0, 0], [w, y1, 0], d], 6, C, STONE); wall(i, [[-w, y0, 0], b, c, [-w, y1, 0]], 6, C, STONE); B.push(box(-w, y1, F + 98, w, y0, C, STONE), box(-w, y1, 6, w, y0, F, SILL), box(-46, y0, -40, 46, y0 + 26, 4, SILL), box(-w - 5, y0, F, -w, y0 + 3, F + 104, BEAM), box(w, y0, F, w + 5, y0 + 3, F + 104, BEAM), box(-w - 5, y0, F + 98, w + 5, y0 + 4, F + 106, BEAM))
  }
  B.push(loft(ring(n, I - .5, C - 8), ring(n, I - .5, C), PLANK, [PLANK, PLANK])); for (const x of [-90, -30, 30, 90]) { const l = Math.sqrt(Math.max(0, (I * .955) ** 2 - (Math.abs(x) + 4) ** 2)); B.push(box(x - 4, -l, C - 18, x + 4, l, C - 8, BEAM)) }
  // the upper part grows narrower
  const T = 372, r = 112; B.push(loft(ring(n, R + 5, C - 2), ring(n, R + 5, C + 6), EDGE)); for (let i = 0; i < n; i++) { const a = ring(n, R, C + 6), b = ring(n, I, C + 6), c = ring(n, r, T), d = ring(n, r - 14, T), j = (i + 1) % n; B.push(loft([a[i], a[j], b[j], b[i]], [c[i], c[j], d[j], d[i]], k => k === 0 ? PLASTER : STONE, [STONE, STONE])) }
  B.push(loft(ring(n, r + 12, T), ring(n, r + 12, T + 8), BEAM), loft(ring(n, r + 8, T + 8), ring(n, 10, T + 116), SHINGLE), loft(ring(8, 5, T + 110), ring(8, 2, T + 138), BEAM))
  // windows of the upper part, on the slope
  const at = (z: number) => R + (r - R) * (z - C - 6) / (T - C - 6); for (const [k, z] of [[2, 214], [5, 236], [8, 214], [11, 236], [2, 306], [8, 306]] as [number, number][]) { const a = (k + 1) / n * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), rr = Math.cos(Math.PI / n), pl = (w: number, h0: number, h1: number, t0: number, t1: number, sh: string, cap = sh) => { const q = (h: number, t: number, x: number): V3 => { const e = at(z + h) * rr + t; return [e * c - x * s, e * s + x * c, z + h] }; B.push(loft([q(h0, t0, -w), q(h0, t0, w), q(h1, t0, w), q(h1, t0, -w)], [q(h0, t1, -w), q(h0, t1, w), q(h1, t1, w), q(h1, t1, -w)], sh, [sh, cap])) }; pl(17, -4, 48, -1, 2.5, BEAM); pl(13, 0, 44, 2, 3.2, BEAM, GLASS); pl(20, -8, -4, -1, 7, SILL) }
  // axle, sails and the pole that turns the cap
  B.push(upright(ring(8, 9, 0).map(v => [v[0], T + 40 + v[1]] as P2), -172, -60, BEAM), box(-26, -122, T + 8, 26, -60, T + 76, BOARD), ...sails(-172, T + 40, 214, .42), loft([[-5, 100, T + 14], [5, 100, T + 14], [5, 100, T + 24], [-5, 100, T + 24]], [[-5, 232, 60], [5, 232, 60], [5, 232, 70], [-5, 232, 70]], BEAM))
  B.push(...stones(0, -34, F, 50), loft(ring(8, 6, F + 28, 0, -34), ring(8, 6, C - 18, 0, -34), BEAM))
  return { prims: B, tris: [], ents: [door(-26.5, 26.5, O[D][1] - 4, F + 1, 96.5), model('crate_misc2', [-92, 40, F], 20), model('crate_misc1', [-84, 80, F], 60), model('barrel_black1', [96, 30, F]), ...lamp([60, 60, C - 20])], nodes: [node(0, 206, 24), node(0, 106, F + 24), node(-60, 50, F + 24), node(68, 72, F + 24), node(90, -40, F + 24), node(-90, -40, F + 24)] }
}
/** a timber body on a trestle, reached by a stair at the back */
function post(): Piece {
  const B: Prim[] = [], X = 92, Y = 112, F = 104, E = 250, t = 6, w = 26
  for (const s of [-1, 1]) B.push(box(Math.min(s * 96, s * 124), -14, -60, Math.max(s * 96, s * 124), 14, 22, STONE), box(-14, Math.min(s * 96, s * 124), -60, 14, Math.max(s * 96, s * 124), 22, STONE))
  B.push(box(-128, -8, 22, 128, 8, 36, BEAM), box(-8, -128, 36, 8, 128, 50, BEAM), loft(ring(8, 15, 36), ring(8, 15, F - 14), BEAM))
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = (d: number, z: number): V3[] => x ? [[x * d, -6, z], [x * (d - 14), -6, z], [x * (d - 14), 6, z], [x * d, 6, z]] : [[-6, y * d, z], [-6, y * (d - 14), z], [6, y * (d - 14), z], [6, y * d, z]]; B.push(loft(p(116, x ? 36 : 50), p(26, F - 14), BEAM)) }
  for (const x of [-X + 6, 0, X - 6]) B.push(box(x - 6, -Y, F - 14, x + 6, Y, F - 6, BEAM)); B.push(box(-X, -Y, F - 6, X, Y, F, PLANK))
  const O = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => B.push(box(x0, y0, z0, x1, y1, z1, BOARD))
  // walls: back (+y) with the door, sides with a window each, front closed
  O(-X, -Y, F, X, -Y + t, E); O(-X, Y - t, F, -w, Y, E); O(w, Y - t, F, X, Y, E); O(-w, Y - t, F + 98, w, Y, E)
  for (const s of [-1, 1]) { const a = s < 0 ? -X : X - t, b = a + t; O(a, -Y + t, F, b, -20, E); O(a, 20, F, b, Y - t, E); O(a, -20, F, b, 20, F + 40); O(a, -20, F + 88, b, 20, E); const o = s < 0 ? a - 2 : b, p = o + 2; B.push(box(o, -24, F + 36, p, 24, F + 40, BEAM), box(o, -24, F + 88, p, 24, F + 92, BEAM), box(o, -24, F + 40, p, -20, F + 88, BEAM), box(o, 20, F + 40, p, 24, F + 88, BEAM), box(o, -44, F + 38, p, -25, F + 90, STRIP), box(o, 25, F + 38, p, 44, F + 90, STRIP)) }
  for (const x of [-X - 3, X - 5]) for (const y of [-Y - 3, Y - 5]) B.push(box(x, y, F - 8, x + 8, y + 8, E, BEAM))
  // roof and gables
  const H = E + 88; for (const y of [-Y, Y - t]) B.push(loft([[-X, y, E], [X, y, E], [0, y, H]], [[-X, y + t, E], [X, y + t, E], [0, y + t, H]], BOARD)); for (const s of [-1, 1]) { const q = (y: number): V3[] => [[s * (X + 16), y, E - 15.3], [0, y, H], [0, y, H + 9], [s * (X + 16), y, E - 6.3]]; B.push(loft(q(-Y - 14), q(Y + 14), SHINGLE)) }
  B.push(box(-5, -Y - 16, H + 4, 5, Y + 16, H + 12, BEAM)); for (const y of [-50, 10, 60]) B.push(box(-X + t, y - 4, E - 10, X - t, y + 4, E, BEAM))
  // the stair climbs towards -y to a landing
  const n = 13, d = 13, g = Y + 58; B.push(box(-34, Y, F - 6, 34, g, F, PLANK)); for (const x of [-32, 26]) B.push(box(x, g - 8, -40, x + 6, g - 2, F - 6, BEAM)); for (let i = 1; i <= n - 1; i++) { const z = F - i * F / n; B.push(box(-30, g + (i - 1) * d, z - 8, 30, g + i * d, z, PLANK)) }
  for (const x of [-34, 30]) { B.push(loft([[x, g, F - 30], [x + 4, g, F - 30], [x + 4, g, F - 10], [x, g, F - 10]], [[x, g + n * d, -28], [x + 4, g + n * d, -28], [x + 4, g + n * d, -8], [x, g + n * d, -8]], BEAM), box(x, g - 5, F, x + 4, g, F + 38, BEAM), loft([[x, g - 2, F + 34], [x + 4, g - 2, F + 34], [x + 4, g - 2, F + 38], [x, g - 2, F + 38]], [[x, g + n * d - 8, 34], [x + 4, g + n * d - 8, 34], [x + 4, g + n * d - 8, 38], [x, g + n * d - 8, 38]], STRIP), box(x, g + n * d - 12, -10, x + 4, g + n * d - 7, 38, BEAM), box(x, Y, F + 34, x + 4, g, F + 38, STRIP)) }
  // axle, sails, stones
  B.push(upright(ring(8, 8, 0).map(v => [v[0], E - 22 + v[1]] as P2), -156, -70, BEAM), box(-10, -70, F, 10, -58, E - 10, BEAM), ...sails(-156, E - 22, 206, .3), ...stones(0, -8, F, 38), loft(ring(8, 5, F + 28, 0, -8), ring(8, 5, E - 10, 0, -8), BEAM))
  return { prims: B, tris: [], ents: [door(-25.5, 25.5, Y - 3, F + 1, 96.5), model('crate_misc1', [-62, -76, F], 15), model('barrel_grey', [62, -78, F]), ...lamp([40, 34, E - 12])], nodes: [node(0, g + n * d + 34, 24), node(0, g + 80, F - 24), node(0, Y + 28, F + 24), node(0, Y - 34, F + 24), node(62, 30, F + 24), node(-62, 30, F + 24)] }
}
/** a stone well: ring and coping, dark water in it, a crank under a small roof. Nobody falls in, a lid that is not seen closes it */
function well(): Piece {
  const B: Brush[] = [], R = 36, r = 25, C = 39, c = 23, H = 30, T = 35, seg = (a: number, b: number, z0: number, z1: number, sh: string) => { const o0 = ring(8, a, z0), i0 = ring(8, b, z0), o1 = ring(8, a, z1), i1 = ring(8, b, z1); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; B.push(loft([o0[i], o0[j], i0[j], i0[i]], [o1[i], o1[j], i1[j], i1[i]], sh)) } }
  seg(R, r, -60, H, STONE); seg(C, c, H, T, SILL); B.push(loft(ring(8, r + 1, -8), ring(8, r + 1, 10), DARK), loft(ring(8, c + 1, H - 2), ring(8, c + 1, T), 'common/clip'))
  // posts with braces, the beam between them, roof of shingles
  const E = 92, P = 30; for (const x of [-P, P]) { B.push(box(x - 3, -3, T, x + 3, 3, E, BEAM)); const s = Math.sign(x); B.push(loft([[x - s * 3, -2, E - 22], [x - s * 3, 2, E - 22], [x - s * 3, 2, E - 16], [x - s * 3, -2, E - 16]], [[x - s * 17, -2, E - 4], [x - s * 17, 2, E - 4], [x - s * 13, 2, E], [x - s * 13, -2, E]], STRIP)); B.push(loft([[x - 2, -26, E], [x - 2, 26, E], [x - 2, 0, E + 24]], [[x + 2, -26, E], [x + 2, 26, E], [x + 2, 0, E + 24]], BOARD)) }
  B.push(box(-P - 8, -3, E - 4, P + 8, 3, E, BEAM), box(-P - 8, -3, E + 20, P + 8, 3, E + 25, BEAM))
  for (const s of [-1, 1]) { const q = (x: number): V3[] => [[x, s * 34, E - 6], [x, 0, E + 25], [x, 0, E + 30], [x, s * 34, E - 1]]; B.push(loft(q(-P - 10), q(P + 10), SHINGLE)) }
  // the roller with its crank, the rope and the bucket
  const A = 64, roll = (x0: number, x1: number, q: number, sh: string) => { const l = (x: number): V3[] => ring(8, q, 0).map(v => [x, v[0], A + v[1]]); B.push(loft(l(x0), l(x1), sh)) }
  roll(-P + 3, P - 3, 4.5, BEAM); roll(P + 3, P + 9, 1.5, STRIP); B.push(box(P + 8, -1.5, A - 12, P + 10, 1.5, A + 1.5, STRIP), box(P + 10, -1.5, A - 12, P + 18, 1.5, A - 9, STRIP)); roll(-5, 5, 5.5, ROPE)
  B.push(box(-.7, 4, T + 14, .7, 5.4, A, ROPE), loft(ring(8, 5, T + 2, 0, 4.7), ring(8, 6.5, T + 12, 0, 4.7), PLANK), box(-6, 4, T + 12, 6, 5.4, T + 14, STRIP))
  return { prims: B, tris: [], ents: [], nodes: [] }
}
const raw = (r: Raw): Piece => ({ tris: [], prims: r.b.map(F => new Brush(F.map(f => ({ p: [f.slice(1, 4), f.slice(4, 7), f.slice(7, 10)] as [V3, V3, V3], sh: r.sh[f[0]], t: [...f.slice(10, 15), 0, 0, 0, 0] })))), nodes: r.e.filter(e => e.c.startsWith('node_')).map(e => ({ cls: e.c, o: e.o as V3, yaw: e.y })), ents: r.e.filter(e => !e.c.startsWith('node_')).map((e): Ent => ({ k: e.c === 'light' ? { classname: 'light', origin: e.o.join(' '), light: e.l ?? '60', _color: e.col ?? '1 .8 .5' } : { classname: e.c, model: 'xmodel/' + e.m, origin: e.o.join(' '), angles: `0 ${e.y} 0`, modelscale: String(e.s ?? 1) }, prims: [] })) })
const water = (): Piece => { const p = raw(WATERMILL); p.ents.push(door(-24.5, 24.5, -154, 13, 96.5), door(-97.5, -50.5, 154, 13, 96.5)); return p }
const def = (id: string, tr: string, en: string, x: number, y: number, h: number, enter: boolean): BuildingDef => ({ id, map: 'own', box: [-x, -y, -90, x, y, h], ground: 0, name: [tr, en], tags: ['own'], enter })
/** the structure that goes across a river */
export const WEIRID = 'own_weir'
export const OWNBUILD: { d: BuildingDef; make: () => Piece }[] = [
  { d: def('own_towermill', 'Taş yel değirmeni', 'Stone windmill', 170, 170, 620, true), make: tower },
  { d: def('own_postmill', 'Ahşap yel değirmeni', 'Wooden windmill', 128, 170, 450, true), make: post },
  { d: def('own_watermill', 'Su değirmeni (çarklı)', 'Water mill with a wheel', 292, 170, 460, true), make: water },
  { d: def(WEIRID, 'Dere başı ve sonu: taş kemer', 'Start and end of a stream: stone arch', 20, 350, 200, false), make: () => raw(WEIR) },
  { d: def('own_well', 'Kuyu (taş, çıkrıklı)', 'Well with a crank', 42, 40, 124, false), make: well }]
export const ownPiece = (id: string): Piece | null => OWNBUILD.find(q => q.d.id === id)?.make() ?? null
