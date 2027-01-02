/** Project -> solid geometry. Shared by the 3D view (triangles) and the compiler (.map text). */
import { liftOf } from './legs.ts'
import { areaPts, inPoly } from './area.ts'
import { sandbags } from './sandbags.ts'
import { CARDS, PLANTS, SPECIES } from './plants.ts'
import { Brush, Patch, Xf, box, prism, CAULK, cornersOf, planeOf } from './mapfile.ts'
import { goneAt, keepGround, cutGround, SQ, sqPos, sqSide } from './groundcut.ts'
import type { Prim, PVert, V3 } from './mapfile.ts'
import { GROWS, LINES } from './schema.ts'
import type { Obj, Project, Terrain, Vec } from './schema.ts'
import { OWNROAD, ROADS, roadLook, roadUV } from './roadtex.ts'
import { cutBeside, cutHeights, cutsHill, heldRoad, sideRise, uneven } from './roadcut.ts'
import { floorAt, isTrench, trenchesOf } from './trench.ts'
import type { Trench } from './trench.ts'
import { frames, halfRoad, RISE, walkGrid, walkOf, walkPatches, walkRuns } from './walks.ts'
import type { Run } from './walks.ts'
import { plankFence } from './planks.ts'
import { deckAt, decksOf } from './bridge.ts'
import type { Deck } from './bridge.ts'
import { evenly, isLoop, nearest, simplify, smooth } from './lines.ts'
import type { Pt, XY } from './lines.ts'
import { inLake, isLake, isRing, slabs, spans, wetFar, within } from './lake.ts'
import { farTrees, mountAt, mountLays, mountsOf, mountUv } from './mount.ts'
import type { MountLay } from './mount.ts'
import { wingFar, wingOf } from './cellarshape.ts'
import { sinkOf } from './skin.ts'
import { bankOf, fillPatches, fillsOf, holdBack, keepsEarth, keepsPit } from './earth.ts'
import type { Fill } from './earth.ts'

export const CELL = 128
/** ground textures that fade at their edge (vertex alpha) */
export const BASES: [string, [string, string]][] = [['normandy/ground/dirt@earthbasenoise_lpa', ['Toprak', 'Soil']], ['normandy/ground/grass@lp_brecort1b', ['Çayır', 'Meadow']], ['belgium/ground/snow@1024lightfill', ['Kar', 'Snow']], ['normandy/ground/dirt@ground2', ['Koyu toprak', 'Dark soil']], ['normandy/ground/gravel@gravelfill_tan', ['Çakıl', 'Gravel']], ['belgium/ground/snow@1024rough_1', ['Engebeli kar', 'Rough snow']], ['belgium/ground/snow@lightleaf', ['Yaprak dökülmüş kar', 'Snow with leaves']], ['belgium/ground/rock@rubble_2asnow', ['Karlı moloz', 'Snowy rubble']], ['normandy/road/brick@cobbleroad_dusty', ['Parke taşı', 'Cobbles']], ['normandy/floors/concrete@grayconc1', ['Beton', 'Concrete']], ['russia/ground/dirt@stalinash_dark', ['Stalingrad külü', 'Ash of Stalingrad']], ['global_use/gravel@unpavedroad1_flat', ['İnce çakıl', 'Fine gravel']]]
/** ground looks the game has no soft-edged material for: our own material over a picture of the user's game */
export const OWNMAT: Record<string, string> = { 'fe/ground_rock': 'global_use/rock@stonecore', 'fe/ground_stones': 'normandy/ground/rock@rubble_dirty2a', 'fe/ground_gravel': 'normandy/ground/gravel@gravelfill_tan', 'fe/ground_cobble': 'normandy/floors/rock@oldrock', 'fe/ground_trodden': 'belgium/ground/snow@footpath_solid', 'fe/ground_snowleaf': 'belgium/ground/snow@lightleaf', 'fe/ground_snowrough': 'belgium/ground/snow@1024rough_1', 'fe/ground_snowrubble': 'belgium/ground/rock@rubble_2asnow', 'fe/mount_rock': 'austria/walls/rock@lrg_cliffacebottom', 'fe/mount_rockb': 'austria/walls/rock@lrg_cliffacebottom', 'fe/mount_snow': 'belgium/ground/snow@1024rough_1', 'fe/mount_white': 'belgium/ground/snow@1024rough_1', 'fe/mount_dirt': 'austria/ground/dirt@ravine_top' }
export const OWNDECAL: Record<string, string> = { 'fe/burnmark': 'decals/decal@blastmark1' }
/** flat trees whose own material takes shadows: seen against the sun they would be black walls */
export const OWNCARD: Record<string, string> = { 'fe/card_leafy': 'normandy/foliage/foliage_clampy@treeline2_cntr', 'fe/card_bocage': 'normandy/foliage/foliage_clampy@treeline3_cntr', 'fe/card_bare': 'russia/background/foliage_masked@russian_treeline', 'fe/card_hedge': 'global_use/foliage_masked@bushwall1agrass', 'fe/card_hedge2': 'global_use/foliage_masked@bushwall1grass' }
/** flat pictures get no light of their own, so they are given the light of the map: bright by day, dark at night */
export const cardLight = (sun: number, sunc: number[], amb: number, ambc: number[]) => [0, 1, 2].map(i => Math.round(255 * clamp(sun * sunc[i] * .28 + amb * ambc[i] * .9, .06, 1))) as V3
/** a name for a second copy of a texture; snow@x and snow_x are two different ones */
export const copyName = (sh: string) => sh.split('/').pop()!.replace(/@/g, '_at_').replace(/\W/g, '_')
/** a picture on something nobody bumps into */
/** the tools hold 63 letters of a name, "textures/" among them, and break down at a longer one */
export const softOf = (sh: string) => { const n = 'fe/soft_' + sh.replace(/\W+/g, '_'); if (n.length < 54) return n; let h = 7; for (const c of n) h = (h * 31 + c.charCodeAt(0)) >>> 0; return n.slice(0, 44) + '_' + h.toString(36) }
export const softShaders = (l: string[]) => l.map(m => `textures/${softOf(m)}\r\n{\r\n\tsurfaceparm foliage\r\n\tsurfaceparm nonsolid\r\n\tsurfaceparm trans\r\n\tqer_editorimage textures/${m}.tga\r\n\t{\r\n\t\tmap textures/${m}.tga\r\n\tnextbundle\r\n\t\tmap $lightmap\r\n\t}\r\n}\r\n`).join('\r\n')
export const cardShaders = () => Object.entries(OWNCARD).map(([n, m]) => `textures/${n}\r\n{\r\n\tsurfaceparm foliage\r\n\tsurfaceparm nomarks\r\n\tsurfaceparm nolightmap\r\n\tqer_editorimage textures/${m}.tga\r\n\t{\r\n\t\tmap clampy textures/${m}.tga\r\n\t\trgbgen vertex\r\n\t\talphaFunc GE128\r\n\t\tdepthWrite\r\n\t}\r\n}\r\n`).join('\r\n')
/** the game draws layers of one kind in any order: those of a mountain say themselves which comes first (whole numbers only, it cuts off the rest) */
const MOUNTSORT: Record<string, number> = { 'fe/mount_rock': 8, 'fe/mount_rockb': 9, 'fe/mount_snow': 10 }
export const ownShaders = () => [...Object.entries(OWNMAT), ...Object.entries(OWNROAD).map(([n, q]) => [n, q.sh])].map(([n, m]) => `textures/${n}\r\n{\r\n\tsurfaceparm ${n === 'fe/ground_gravel' ? 'gravel' : n === 'fe/mount_dirt' ? 'dirt' : OWNROAD[n]?.surf ?? (/^fe\/(ground_(trodden|snow(leaf|rough))|mount_(snow|white))$/.test(n) ? 'snow' : 'rock')}\r\n\tsurfaceparm noncolliding\r\n\tpolygonOffset\r\n${MOUNTSORT[n] ? `\tsort ${MOUNTSORT[n]}\r\n` : ''}\tqer_editorimage textures/${m}.tga\r\n\t{\r\n\t\tmap textures/${m}\r\n\t\trgbGen exactVertex\r\n\t\talphagen vertex\r\n\t\tblendFunc blend\r\n\tnextbundle\r\n\t\tmap $lightmap\r\n\t\tblendFunc filter\r\n\t}\r\n}\r\n`).join('\r\n') + '\r\n' + Object.entries(OWNDECAL).map(([n, m]) => `textures/${n}\r\n{\r\n\tsurfaceparm nonsolid\r\n\tsurfaceparm trans\r\n\tpolygonOffset\r\n\tqer_editorimage textures/${m}.tga\r\n\t{\r\n\t\tmap textures/${m}\r\n\t\tblendFunc blend\r\n\tnextbundle\r\n\t\tmap $lightmap\r\n\t\tblendFunc filter\r\n\t}\r\n}\r\n`).join('\r\n')
export const LAYERS: [string, [string, string]][] = [['normandy/ground/a_grass1b', ['Çim', 'Grass']], ['normandy/ground/dirt_oldpacked', ['Sıkışmış toprak', 'Packed dirt']], ['normandy/ground/dirt_earthbase', ['Çıplak toprak', 'Bare earth']], ['russia/ground/brickrubble1_russia', ['Tuğla moloz', 'Brick rubble']], ['belgium/ground/snow_1024lightfill', ['Kar', 'Snow']], ['normandy/road/asphalt_road01', ['Asfalt', 'Asphalt']], ['fe/ground_rock', ['Kaya', 'Rock']], ['fe/ground_stones', ['Taşlı toprak', 'Stony earth']], ['fe/ground_gravel', ['Çakıl', 'Gravel']], ['fe/ground_cobble', ['Eski taş', 'Old stone']], ['fe/ground_snowrough', ['Engebeli kar', 'Rough snow']], ['fe/ground_trodden', ['Ezilmiş kar', 'Trodden snow']], ['fe/ground_snowleaf', ['Yaprak dökülmüş kar', 'Snow with leaves']], ['fe/ground_snowrubble', ['Karlı moloz', 'Snowy rubble']]]
export const LINEMAT: Record<string, { side: string; top: string; scale: number; /** a second scale: the picture is squeezed in height */ v?: number; /** the posts are part of the picture */ bare?: true; /** the picture hangs from the top edge */ hang?: true }> = {
  picket: { side: 'normandy/transparents/wood_masked@fence1', top: 'normandy/trim/wood@trim_beam1', scale: .25, bare: true }, coop: { side: 'normandy/transparents/metal_fence@wiremesh1', top: 'normandy/trim/wood@trim_beam1', scale: .085, v: .043 }, thorn: { side: 'normandy/transparents/metal_masked@barbedfence#0', top: 'normandy/trim/wood@trim_beam1', scale: .1, v: .08 },
  bridgerail: { side: 'normandy/pegasus/metal_fence@pegasus_railing', top: 'industrial/metal@blackpipe', scale: .157, bare: true }, piperail: { side: 'normandy/pegasus/metal_masked@pegasus_railing1', top: 'industrial/metal@blackpipe', scale: .157, bare: true }, spears: { side: 'austria/transparents/metal_masked@ironfence1a', top: 'industrial/metal@blackpipe', scale: .25 },
  guard: { side: 'austria/trim/metal@guardrail_hrzntl', top: 'austria/trim/metal@guardrail_hrzntl', scale: .207, v: .0625, bare: true }, shiprail: { side: 'battleship/metal_masked@railing2', top: 'industrial/metal@blackpipe', scale: .1875, bare: true }, crossrail: { side: 'austria/transparents/metal_masked@chateau_railing', top: 'industrial/metal@blackpipe', scale: .25, bare: true },
  farmrail: { side: 'normandy/floors/wood@barnboard1rd', top: 'normandy/floors/wood@barnboard1rd', scale: .25 }, postrail: { side: 'normandy/floors/wood@barnboard1rd', top: 'normandy/floors/wood@barnboard1rd', scale: .25 }, crooked: { side: 'normandy/floors/wood@barnboard1rd', top: 'normandy/trim/wood@trim_beam1', scale: .25 }, slats: { side: 'normandy/floors/wood@barnboard1', top: 'normandy/trim/wood@trim_beam1', scale: .25 }, boards: { side: 'normandy/floors/wood@barnboard1', top: 'normandy/trim/wood@trim_beam1', scale: .25 },
  snowfence: { side: 'belgium/walls/wood@woodfence_winter', top: 'normandy/floors/wood@barnboard1', scale: .25, hang: true },
  stone: { side: 'normandy/walls/rock@normndy_extvillage1', top: 'global_use/concrete@sidewalk_trimmoss', scale: .25 }, brick: { side: 'normandy/walls/brick@brick2', top: 'global_use/concrete@sidewalk_trimmoss', scale: .25 },
  concrete: { side: 'belgium/walls/concrete@extbunkerwall2_dusted', top: 'belgium/roofs/concrete@bunker_roof', scale: .25 }, fence: { side: 'russia/walls/wood@shackwall1wtorn', top: 'normandy/floors/wood@barnboard1', scale: .25 },
  camp: { side: 'training/metal_masked@hogwiredark', top: 'russia/walls/wood@shackwall1wtorn', scale: .125 }, chain: { side: 'industrial/metal_fence@fencing1', top: 'industrial/metal@sewerpipe_lead2', scale: .15 }, hog: { side: 'training/metal_masked@hogwirelight', top: 'normandy/trim/wood@trim_beam1', scale: .125 }, barbed: { side: 'industrial/metal_fence@barbed4pointd', top: 'normandy/trim/wood@trim_beam1', scale: .05 }, rail: { side: 'austria/transparents/metal_masked@ironfence1a', top: 'russia/walls/concrete@stalin1', scale: .25 },
  hedge: { side: 'normandy/ground/grass@lp_brecort1b', top: 'normandy/ground/grass@lp_brecort1b', scale: .5 },
  dirtroad: { side: '', top: 'normandy/ground/dirt_oldpacked', scale: 0 }, stoneroad: { side: '', top: 'normandy/floors/rock@cobbl_patrn1a', scale: 0 }, path: { side: '', top: 'normandy/ground/dirt_earthbase', scale: 0 }, kerbroad: { side: '', top: 'normandy/road/asphalt@road01', scale: 0 },
}
/** models along a line. `guard` is a wall whose posts are models */
export const ROW: Record<string, { models: string[]; step: number; jit: number; turn: number; /** half length of a straight piece; these models lie along their own Y */ half?: number; /** the model is moved up or down to stand on the ground */ z?: number; /** leant over its own length */ tilt?: number }> = {
  sandbag: { models: ['sandbags_long'], step: 186, jit: 0, turn: 0, half: 97 }, wire: { models: ['obstacle_spiralbarbwire'], step: 112, jit: 0, turn: 0, half: 58 },
  traps: { models: ['hedgehog_lp'], step: 96, jit: 5, turn: 0, z: -14 }, logs: { models: ['obstacle_woodcord'], step: 118, jit: 0, turn: 0, half: 60, z: 28 },
  barricade: { models: ['crate_misc1', 'crate_misc1a', 'barrel_black1', 'barrel_grey', 'crate_misc_green1'], step: 40, jit: 3, turn: 0 },
  cross: { models: ['crossfence'], step: 144, jit: 0, turn: 0, half: 74, z: 26, tilt: 330 }, guard: { models: ['guardrailpost'], step: 100, jit: 0, turn: 0 },
  trees: { models: ['tallleafytreenormal', 'fulltreea', 'tallskinnytreea', 'tallleafytreetall', 'largeheavytreea'], step: 190, jit: 44, turn: 360 }, bushes: { models: ['fullspikeyshrub', 'genericshrub', 'roundfullshrub', 'tallshrub'], step: 78, jit: 22, turn: 360 },
}
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export function rng(seed: number) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
export const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0 }

/** Points of a drawn line in world space (stored relative to the object). */
/** the points as they were drawn, on the map */
export const rawPts = (o: Obj): Pt[] => { const x = new Xf(o.yaw, [o.p[0], o.p[1], 0]); return ((o.d.pts ?? []) as Pt[]).map(p => { const q = x.pt([p[0], p[1], 0]); return p[2] ? [q[0], q[1], 1] : [q[0], q[1]] }) }
/** the line as it is built: bends included */
/** roads and rivers: even steps, round by default */
export const flows = (t: string) => t === 'road' || t === 'river'
export const linePts = (o: Obj): XY[] => { const R = rawPts(o), P = isRing(o) && !isLoop(R) ? [...R, R[0]] : R, k = o.d.bend ?? (flows(o.t) ? 100 : 0); if (flows(o.t)) return P.length < 2 ? [] : k ? evenly(smooth(P, k), 64) : densify(P.map(p => [p[0], p[1]] as XY), 64); return P.length < 3 || !k ? P.map(p => [p[0], p[1]]) : simplify(smooth(P, k, !!o.d.closed), 2.5) }
const curved = (o: Obj) => (o.d.pts?.length ?? 0) > 2 && (o.d.bend ?? 0) > 0
export const houseSize = (o: Obj) => [o.d.w as number, o.d.l as number]
/** what a house covers around its origin: the main block and its extension */
/** the house a place lies in */
export const homeAt = (p: Project, v: Vec): string => p.objs.find(o => o.t === 'house' && !o.d.noin && (a => { const x = (v[0] - o.p[0]) * Math.cos(a) + (v[1] - o.p[1]) * Math.sin(a), y = (v[1] - o.p[1]) * Math.cos(a) - (v[0] - o.p[0]) * Math.sin(a); return houseRects(o).some(r => x > r[0] && x < r[2] && y > r[1] && y < r[3]) })(o.yaw * Math.PI / 180))?.id ?? ''
export function houseRects(o: Obj): [number, number, number, number][] {
  const { w, l, annex: a } = o.d, R: [number, number, number, number][] = [[-w / 2, -l / 2, w / 2, l / 2]]; if (!a?.w) return R
  const s = a.side, k = a.off ?? 0, x = s % 2 ? (s === 1 ? 1 : -1) * (w + a.w) / 2 : k, y = s % 2 ? k : (s === 2 ? 1 : -1) * (l + a.l) / 2; R.push([x - a.w / 2, y - a.l / 2, x + a.w / 2, y + a.l / 2]); return R
}
export function distToLine(x: number, y: number, P: [number, number][]) {
  let best = 1e9, bi = 0, bt = 0
  for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], e = best + 1e-6; if (a[0] - x > e && b[0] - x > e || x - a[0] > e && x - b[0] > e || a[1] - y > e && b[1] - y > e || y - a[1] > e && y - b[1] > e) continue; const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); if (d < best) { best = d; bi = i; bt = t } }
  return [best, bi, bt] as const
}
/** where the outer doors of a house are, around its origin: filled in by house.ts, which itself builds on this file */
export const houseDoors: { at: (o: Obj) => XY[] } = { at: () => [] }
export type Footprint = (o: Obj) => [number, number, number, number] | null   // stock building size around its origin
/** is there something to stand on that somebody built: also where the ground was erased */
export function builtOn(objs: Obj[], foot?: Footprint, kinds = ['house', 'building', 'block']): (x: number, y: number) => boolean {
  const L = objs.filter(o => !o.hidden && kinds.includes(o.t)).map(o => { const a = -o.yaw * Math.PI / 180, B = o.t === 'building' ? [foot?.(o) ?? [-250, -250, 250, 250]] : o.t === 'house' ? houseRects(o) : [[-o.d.w / 2, -o.d.l / 2, o.d.w / 2, o.d.l / 2]]; return { x: o.p[0], y: o.p[1], c: Math.cos(a), s: Math.sin(a), B, r: Math.max(...B.map(b => Math.hypot(Math.max(-b[0], b[2]), Math.max(-b[1], b[3])))) } })
  return (x, y) => L.some(q => { const dx = x - q.x, dy = y - q.y; if (Math.hypot(dx, dy) > q.r) return false; const u = dx * q.c - dy * q.s, v = dx * q.s + dy * q.c; return q.B.some(b => u >= b[0] && u <= b[2] && v >= b[1] && v <= b[3]) })
}

/** Terrain heights after roads were smoothed and building sites levelled. */
/** the outline of the map: players stay inside. There is only one; the last one counts */
export const edgeOf = (p: Project): Obj | undefined => p.base ? undefined : p.objs.filter(o => o.t === 'edge' && !o.hidden && (o.d.pts?.length ?? 0) > 2).at(-1)
export const edgeLine = (o: Obj): XY[] => { const P = linePts(o); return P.length > 2 ? [...P, P[0]] : [] }
export const inLine = (x: number, y: number, P: XY[]): boolean => { let r = false; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r } return r }
/** how far the ground goes on behind the outline: room for the hill and its rows of trees */
export const BEHIND = 704
const trimmed = new WeakMap<object, { e: Obj; T: Terrain }>()
/** A map whose ground ends behind the trees of its outline: what lies further out counts as erased. */
export function groundOf(p: Project): Terrain {
  const T = p.terrain, e = edgeOf(p); if (!e?.d.trim) return T; const was = trimmed.get(T); if (was?.e === e) return was.T
  const P = edgeLine(e); if (P.length < 4) return T; const m = sqSide(T), S = new Set(T.gone ?? []); for (let k = 0; k < m * m; k++) { const [x, y] = sqPos(T, k), a = x + SQ / 2, b = y + SQ / 2; if (!inLine(a, b, P) && distToLine(a, b, P)[0] > BEHIND) S.add(k) }
  const R = { ...T, gone: [...S].sort((a, b) => a - b) }; trimmed.set(T, { e, T: R }); return R
}
export const shaped = (p: Project): Project => { const T = groundOf(p); return T === p.terrain ? p : { ...p, terrain: T } }
/** the wall nobody sees, all around */
export const edgeBrushes = (o: Obj, g: Ground): Brush[] => borderBrushes({ ...o, d: { ...o.d, closed: true, who: 'player', h: 1400 } }, g)
/** where rivers leave the map: the nearest one, how far its water is, and which way the dry land lies */
export function shoreOf(g: Ground, x: number, y: number): { d: number; bank: number; s: number; nx: number; ny: number } | null {
  let r: ReturnType<typeof shoreOf> = null
  for (const q of g.rivers) { const m = nearest(x, y, q.P), lake = isLake(q.o), d = lake ? wetFar(q.o, q.P)(x, y) : m.d - q.half; if (r && r.d <= d) continue; if (lake) { const l = (d < 0 ? -1 : 1) * (m.d || 1); r = { d, bank: q.o.d.bank ?? 120, s: q.S[0], nx: (x - m.p[0]) / l, ny: (y - m.p[1]) / l }; continue } const a = q.P[m.i], b = q.P[m.i + 1] ?? a, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, side = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0 ? -1 : 1, S = q.S[m.i] + ((q.S[m.i + 1] ?? q.S[m.i]) - q.S[m.i]) * m.t; r = { d, bank: q.o.d.bank ?? 120, s: S, nx: -(b[1] - a[1]) / l * side, ny: (b[0] - a[0]) / l * side } }
  // on the bank that closes a river behind the outline nothing is wet
  if (r && r.d < r.bank && g.fine && g.bare(x, y) > r.s + 14) return { ...r, d: r.bank }
  return r
}
/** nothing grows in the water: what would stand there moves on to the bank, close together like the wood along a river */
function ashore(L: Placed[], P: XY[], g: Ground, seed: number): Placed[] {
  if (!g.rivers.length) return L; const R = rng(seed), out: Placed[] = []
  for (const m of L) {
    const q = shoreOf(g, m.p[0], m.p[1]), dry = q ? Math.min(60, q.bank * .5) : 0; if (!q || q.d >= dry) { out.push(m); continue }
    const go = dry - q.d + R() * 170; if (go > 760) continue; const x = m.p[0] + q.nx * go, y = m.p[1] + q.ny * go
    if (inLine(x, y, P) || distToLine(x, y, P)[0] < 26 || Math.abs(x) > g.half - 20 || Math.abs(y) > g.half - 20 || g.gone(x, y) || (shoreOf(g, x, y)?.d ?? 1e9) < dry * .8) continue
    out.push({ ...m, p: [x, y, g.at(x, y) - 4] })
  }
  return out
}
/** rows of plants outside the outline, by look and density: what grows there and how far out */
const RIM: Record<string, Record<string, [string, number][]>> = {
  trees: { '': [['trees', 90], ['trees', 260]], mid: [['trees', 90], ['trees', 200], ['trees', 320]], full: [['trees', 90], ['trees', 180], ['trees', 290], ['trees', 410]] },
  bushes: { '': [['bushes', 70]], mid: [['bushes', 45], ['bushes', 100]], full: [['bushes', 40], ['bushes', 90], ['bushes', 150]] },
  both: { '': [['bushes', 60], ['trees', 210]], mid: [['bushes', 50], ['trees', 180], ['trees', 310]], full: [['bushes', 40], ['bushes', 90], ['trees', 200], ['trees', 300], ['trees', 420]] },
}
/** more plants than this around the map make the game slow */
export const RIMMAX = 900
/** trees or bushes just outside the outline */
export function edgeModels(o: Obj, g: Ground): Placed[] {
  const rows = RIM[o.d.deco]?.[o.d.thick ?? '']; if (!rows) return []; const P = edgeLine(o), out: Placed[] = []; let len = 0; for (let i = 0; i + 1 < P.length; i++) len += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])
  const wide = Math.max(1, rows.reduce((s, r) => s + len / ROW[r[0]].step, 0) / RIMMAX), own = ((o.d.own ?? []) as string[]).filter(n => SPECIES[n]?.r), low = own.filter(n => SPECIES[n].c === 'bush'), high = own.filter(n => SPECIES[n].c !== 'bush')
  rows.forEach(([line, off], k) => { for (const m of rowModels({ ...o, id: o.id + k, d: { ...o.d, own: o.d.deco !== 'both' ? own : line === 'bushes' ? low : high, line, closed: true } }, g, wide)) { const q = nearest(m.p[0], m.p[1], P), a = P[q.i], b = P[q.i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (inLine(q.p[0] + nx * 8, q.p[1] + ny * 8, P)) { nx = -nx; ny = -ny } let e = off; /* where the ground ends close by, the first row of trees moves in */ if (rows.findIndex(w => w[0] === line) === k) while (e > 44 && g.gone(q.p[0] + nx * e, q.p[1] + ny * e)) e *= .85; const x = q.p[0] + nx * e, y = q.p[1] + ny * e; if (inLine(x, y, P) || distToLine(x, y, P)[0] < e * .6 || Math.abs(x) > g.half - 20 || Math.abs(y) > g.half - 20 || g.gone(x, y)) continue; out.push({ ...m, p: [x, y, g.at(x, y) - 4], solid: false }) }
    // a row further out is longer: sharp corners get their own plants
    const L = out.filter(m => m.model).slice(-40).map(m => m.model), r = rng(hash(o.id) + k), n = P.length - 1; let area = 0; for (let i = 0; i < n; i++) area += P[i][0] * P[i + 1][1] - P[i + 1][0] * P[i][1]; const s = area > 0 ? 1 : -1
    if (L.length) for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[i + 1], u = Math.atan2(s * (a[0] - b[0]), s * (b[1] - a[1])), w = Math.atan2(s * (b[0] - c[0]), s * (c[1] - b[1])); let d = (w - u) * s; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; if (d < .5) continue; const m = Math.max(1, Math.round(off * d / (ROW[line].step * wide))); for (let j = 0; j < m; j++) { const t = u + s * d * (j + .5) / m, x = b[0] + Math.cos(t) * off, y = b[1] + Math.sin(t) * off; if (inLine(x, y, P) || Math.abs(x) > g.half - 20 || Math.abs(y) > g.half - 20 || g.gone(x, y)) continue; out.push({ model: L[Math.floor(r() * L.length)], p: [x, y, g.at(x, y) - 4], ang: [0, r() * 360, 0], scale: .9 + r() * .3, solid: false }) } }
  })
  return ashore(out, P, g, hash(o.id) + 17)
}
/** Banks beside level places (houses, roads) on a slope. A bank of fixed width becomes a wall where the ground is much higher or lower; here it runs out as far as it needs to meet the hill. */
class Banks {
  sum: Float64Array; wt: Float64Array; dz: Float64Array; best: Float64Array
  constructor(n: number) { this.sum = new Float64Array(n); this.wt = new Float64Array(n); this.dz = new Float64Array(n); this.best = new Float64Array(n) }
  /** `raw`: the hill here, `z`: the level place, `e`: how far from it, `span`: where the hill is itself again at the latest */
  add(i: number, raw: number, z: number, e: number, span: number) {
    if (e >= span) return; e = Math.max(0, e); const d = Math.abs(raw - z), q = 1 / (e + 20) ** 2, c = .62 * e * e / (e + 90) / (1 - (e / span) ** 2), m = d < 1e-6 || c < 1e-6 ? 0 : 1 / Math.pow(d ** -4 + c ** -4, .25)
    this.sum[i] += (z + Math.sign(raw - z) * m - raw) * q; this.wt[i] += q; if (q > this.best[i]) { this.best[i] = q; this.dz[i] = d }
  }
  lay(h: Float64Array, raw: Float64Array) { for (let i = 0; i < h.length; i++) if (this.wt[i]) { const t = clamp((this.dz[i] - 40) / 80, 0, 1); if (t) h[i] += (raw[i] + this.sum[i] / this.wt[i] - h[i]) * t * t * (3 - 2 * t) } }
}
export class Ground {
  n: number; cell: number; h: Float64Array; half: number
  /** original maps: the real floors, and the height from which to look down */
  floor: { at(x: number, y: number, top?: number): number | null } | null = null; ref = 1e9
  /** ground that was erased */
  gone: (x: number, y: number) => boolean = () => false
  constructor(p: Project, foot?: Footprint, floor?: Ground['floor'], net = 1) {
    const T = p.terrain; this.n = T.n; this.cell = T.cell; this.half = (T.n - 1) * T.cell / 2; this.h = Float64Array.from(T.h); if (p.base) { this.floor = floor ?? { at: () => null }; this.pave(p, foot); this.decks = decksOf(p, this); return } this.gone = goneAt(groundOf(p))
    this.mounts(p); const raw = Float64Array.from(this.h), at = (x: number, y: number) => this.sample(raw, x, y)
    let bot = Infinity, top = -Infinity; for (const h of raw) { bot = Math.min(bot, h); top = Math.max(top, h) } const bumpy = top - bot > 60, before = bumpy ? Float64Array.from(raw) : null
    let banks = bumpy ? new Banks(raw.length) : null
    for (const o of p.objs) if (o.t === 'road' && !o.hidden && !cutsHill(o)) {
      const P = linePts(o); if (P.length < 2) continue
      const w = halfRoad(o) + 40, R = P.length > 8 ? 4 : 1, hs = P.map((_, i) => { let s = 0, c = 0; for (let k = -R; k <= R; k++) { const q = P[i + k]; if (q) { s += at(...q); c++ } } return s / c })
      this.near(P, w + 220, (i, x, y) => { const [d, s, t] = distToLine(x, y, P), z = hs[s] + (hs[s + 1] - hs[s]) * t, k = clamp(1 - (d - w) / 220, 0, 1); this.h[i] += (z - this.h[i]) * k * k * (3 - 2 * k) })
      if (banks) this.near(P, w + 900, (i, x, y) => { const [d, s, t] = distToLine(x, y, P); banks!.add(i, before![i], hs[s] + (hs[s + 1] - hs[s]) * t, d - w, 900) })
    }
    if (banks) { banks.lay(this.h, before!); before!.set(this.h); banks = new Banks(raw.length) }
    const near = p.objs.some(o => !o.hidden && keepsEarth(o)); let full: Float64Array | null = null
    const own = new Float64Array(T.h.length).fill(1e9), lvl = new Float64Array(T.h.length), kept = new Uint8Array(T.h.length) // the nearest building decides about the ground under and beside it
    for (const o of p.objs) if ((o.t === 'house' || o.t === 'building') && !o.hidden) {
      const B = o.t === 'house' ? houseRects(o) : [foot?.(o)].filter(q => !!q); if (!B.length) continue
      const a = -o.yaw * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), z = at(o.p[0], o.p[1]), R = Math.max(...B.map(b => Math.hypot(Math.max(-b[0], b[2]), Math.max(-b[1], b[3])))) + 400
      // earth that was raised stays up to the walls; only the way out of the doors is kept level
      const keep = keepsEarth(o), pit = keepsPit(o), D = keep || pit ? houseDoors.at(o) : [], door = (u: number, v: number, out: number) => Math.min(1e9, ...D.map(q => { const b = B.reduce((m, r) => { const e = [q[0] - r[0], q[1] - r[1], r[2] - q[0], r[3] - q[1]].map(Math.abs), k = e.indexOf(Math.min(...e)); return e[k] < m[0] ? [e[k], k] : m }, [1e9, 0])[1], n = [[-1, 0], [0, -1], [1, 0], [0, 1]][b], t = clamp((u - q[0]) * n[0] + (v - q[1]) * n[1], 0, out); return Math.hypot(u - q[0] - n[0] * t, v - q[1] - n[1] * t) })), far = (i: number, u: number, v: number, d: number, h: ArrayLike<number>) => !keep || h[i] <= z ? d : door(u, v, 110) + 40
      // a pit stays as it was dug, right up to the walls; only a landing before each door is kept
      const open = (i: number, u: number, v: number, d: number, h: ArrayLike<number>) => pit && d > 0 && h[i] < z - .5 ? clamp(1 - (door(u, v, 64) - 100) / 90, 0, 1) : -1; this.sites.set(o.id, z)
      this.near([[o.p[0], o.p[1]], [o.p[0] + 1, o.p[1]]], R, (i, x, y) => { const dx = x - o.p[0], dy = y - o.p[1], u = dx * c - dy * s, v = dx * s + dy * c, d = Math.min(...B.map(b => Math.hypot(Math.max(b[0] - u, 0, u - b[2]), Math.max(b[1] - v, 0, v - b[3])))), low = open(i, u, v, d, this.h), k = low >= 0 ? low : clamp(1 - (far(i, u, v, d, this.h) - 150) / 230, 0, 1); this.h[i] += (z - this.h[i]) * k * k * (3 - 2 * k); if ((low < 0 || low === 1) && d < Math.max(150, this.cell * 1.42) && d < own[i]) { own[i] = d; lvl[i] = z; kept[i] = keep ? 1 : 0 } })
      if (banks) this.near([[o.p[0], o.p[1]], [o.p[0] + 1, o.p[1]]], R + 1250, (i, x, y) => { const dx = x - o.p[0], dy = y - o.p[1], u = dx * c - dy * s, v = dx * s + dy * c, d = Math.min(...B.map(b => Math.hypot(Math.max(b[0] - u, 0, u - b[2]), Math.max(b[1] - v, 0, v - b[3])))); if (open(i, u, v, d, before!) < 0) banks!.add(i, before![i], z, far(i, u, v, d, before!) - 150, 1500) })
    }
    banks?.lay(this.h, before!)
    // a cellar that reaches out below a hollow: earth lies over it, with an easy slope round it
    for (const o of p.objs) { const w = wingOf(o); if (!w) continue; const z = at(o.p[0], o.p[1]), r = Math.max(...w.parts.map(b => Math.hypot(Math.max(-b[0], b[2]), Math.max(-b[1], b[3])))) + 1400; this.near([[o.p[0], o.p[1]], [o.p[0] + 1, o.p[1]]], r, (i, x, y) => { if (this.h[i] < z) this.h[i] = Math.max(this.h[i], z - Math.max(0, wingFar(w, x, y) - this.cell * 1.5) * .5) }) }
    if (near) { full = Float64Array.from(this.h); for (let i = 0; i < own.length; i++) if (own[i] < 1e9 && !kept[i]) full[i] = lvl[i] }
    for (let i = 0; i < own.length; i++) if (own[i] < 1e9) this.h[i] = lvl[i]
    this.pads = own; this.shaped = Float64Array.from(this.h)
    // outside the outline of the map the land rises
    const E = edgeOf(p); if (E && (E.d.hill ?? 0) > 0) { const P = edgeLine(E), V = p.objs.filter(o => o.t === 'river' && !o.hidden).map(o => { const P = linePts(o); return { P, far: wetFar(o, P), r: o.d.bank ?? 120 } }).filter(q => q.P.length > 1), dale = (x: number, y: number) => { let k = 1; for (const q of V) { const t = clamp((q.far(x, y) - q.r) / 640, 0, 1); k = Math.min(k, .1 + .9 * t * t * (3 - 2 * t)) } return k } /* a river leaves through a valley, not through the hill */; if (P.length > 3) for (let i = 0; i < this.h.length; i++) { const x = (i % this.n) * this.cell - this.half, y = Math.floor(i / this.n) * this.cell - this.half; if (inLine(x, y, P)) continue; const t = clamp((distToLine(x, y, P)[0] - 40) / 620, 0, 1); this.h[i] += E.d.hill * t * t * (3 - 2 * t) * dale(x, y) } }
    const held = holdBack(p, this, full); this.dig(p, net); if (near || held.length || p.objs.some(o => !o.hidden && (bankOf(o) > 0 || sinkOf(o) || keepsPit(o)))) this.fills = fillsOf(p, this, full, foot, held); this.pave(p, foot); this.decks = decksOf(p, this)
    if (p.objs.some(o => isTrench(o) && !o.hidden)) { this.trenches = trenchesOf(p.objs, linePts, (x, y) => this.bare(x, y)); for (const t of this.trenches) for (const q of t.P) this.low = Math.min(this.low, q.za, q.zb) }
  }
  /** what the mountains add to the drawn ground, and how high up a snowy one a place is (0 to 1) */
  mount: Float64Array | null = null; snowy: Float32Array | null = null; /** how stony a planted hill is */ stony: Float32Array | null = null
  /** the ground with roads and house pads in it, before the hills outside the border; how far each point is from the nearest building (1e9: far) */
  shaped: Float64Array = new Float64Array(0); pads: Float64Array = new Float64Array(0)
  /** level of the land far outside: the mean height along the edge of the field */
  rimZ() { const n = this.n; let s = 0; for (let k = 0; k < n - 1; k++) s += this.h[k] + this.h[k * n + n - 1] + this.h[(n - 1) * n + k + 1] + this.h[(k + 1) * n]; return s / (4 * (n - 1)) }
  mounts(p: Project) {
    const L = mountsOf(p); if (!L.length) return; const M = this.mount = new Float64Array(this.h.length), W = this.snowy = new Float32Array(this.h.length)
    for (const o of L) { const P = linePts(o), S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const Q = P.length > 1 ? P : [P[0], [P[0][0] + 1, P[0][1]] as XY]; if (S.length < 2) S.push(1)
      this.near(Q, (o.d.w ?? 3000) / 2, (i, x, y) => { const [d, s, t] = distToLine(x, y, Q), z = mountAt(o, x, y, d, S[s] + (S[s + 1] - S[s]) * t); if (z <= 0) return; const a = M[i]; M[i] = a > 0 ? Math.pow(a ** 4 + z ** 4, .25) : z; if (o.d.grow) (this.stony ??= new Float32Array(this.h.length))[i] = 1; if (o.d.look === 'snow') W[i] = Math.max(W[i], z / (o.d.h || 1)) }) }
    for (let i = 0; i < M.length; i++) this.h[i] += M[i]
  }
  near(P: [number, number][], r: number, f: (i: number, x: number, y: number) => void) {
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), g = (v: number) => clamp(Math.round((v + this.half) / this.cell), 0, this.n - 1)
    for (let a = g(Math.min(...xs) - r); a <= g(Math.max(...xs) + r); a++) for (let b = g(Math.min(...ys) - r); b <= g(Math.max(...ys) + r); b++) f(b * this.n + a, a * this.cell - this.half, b * this.cell - this.half)
  }
  /** height on the triangles the game draws */
  sample(h: ArrayLike<number>, x: number, y: number, n = this.n, cell = this.cell) {
    const u = clamp((x + this.half) / cell, 0, n - 1.0001), v = clamp((y + this.half) / cell, 0, n - 1.0001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, H = (p: number, q: number) => h[q * n + p]
    const h00 = H(i, j), h10 = H(i + 1, j), h01 = H(i, j + 1), h11 = H(i + 1, j + 1)
    return a + b <= 1 ? h00 + (h10 - h00) * a + (h01 - h00) * b : h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - b)
  }
  // ---- rivers: a finer net (F parts of a cell) where they dig
  F = 4
  rivers: Course[] = []; fine: Float64Array | null = null; n2 = 0; cell2 = 0; low = 0; surf: Float32Array | null = null
  /** squares of 8 fine cells that differ from the coarse ground */
  cut: Uint8Array | null = null; /** those that differ but are as plain as the coarse ground: the middle of a lake */ dug: Uint8Array | null = null; beds = new Map<string, Float32Array>()
  dig(p: Project, net = 1) {
    this.reach = farReach(p, this.half)
    this.low = Infinity; for (const h of this.h) this.low = Math.min(this.low, h); const R = p.objs.filter(o => o.t === 'river' && !o.hidden && linePts(o).length > 1).sort((a, b) => +isLake(b) - +isLake(a)) /* lakes first: rivers run into them */, ways = p.objs.filter(o => cutsHill(o) && !o.hidden && linePts(o).length > 1); if (!R.length && !ways.length) return
    /* long wide rivers and many houses together are too many faces for the compiler: then the net is a little coarser */ const wet = R.reduce((s, o) => { const P = linePts(o); let l = 0; for (let i = 0; i + 1 < P.length; i++) l += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); return s + l * ((isLake(o) ? 200 : o.d.w) + 2 * (o.d.bank ?? 120)) }, 0) + ways.reduce((s, o) => { const P = linePts(o); let l = 0; for (let i = 0; i + 1 < P.length; i++) l += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); return s + l * (halfRoad(o) * 2 + 400) }, 0); const built = p.objs.filter(o => o.t === 'house' || o.t === 'building').length; if (wet > 4.5e6 && built >= 12) this.F = wet > 22e6 && built >= 20 ? 1 : 2; this.F = Math.max(1, Math.round(this.F * net))
    const F = this.F, n = this.n2 = (this.n - 1) * F + 1, c = this.cell2 = this.cell / F, X = (i: number) => i * c - this.half, h = new Float64Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) h[j * n + i] = this.sample(this.h, X(i), X(j))
    const surf = this.surf = new Float32Array(n * n).fill(-1e9), m = (n - 1) / 8, cut = this.cut = new Uint8Array(Math.ceil(m) ** 2), M = Math.ceil(m), dug = this.dug = new Uint8Array(M * M), mark = (S: Uint8Array, I: number) => { const i = I % n, j = (I - i) / n; for (const a of i % 8 ? [i >> 3] : [(i >> 3) - 1, i >> 3]) for (const b of j % 8 ? [j >> 3] : [(j >> 3) - 1, j >> 3]) if (a >= 0 && b >= 0 && a < M && b < M) S[b * M + a] = 1 }, raw = h.slice(), G = (v: number) => clamp(Math.round((v + this.half) / c), 0, n - 1)
    if (ways.length) { this.carve(p, ways, h, I => mark(cut, I)); raw.set(h) }
    for (const o of R) {
      const q = course(o, this, this.rivers), { P, S, half } = q, bank = o.d.bank ?? 120, lake = isLake(o), r = half + bank, D = new Float32Array(n * n).fill(1e9), Z = new Float32Array(n * n), hit: number[] = []
      if (lake) this.pool(q, { h, raw, surf, cut, dug, mark, hit, D, Z, G, X })
      else for (let k = 0; k + 1 < P.length; k++) { const [a, b] = [P[k], P[k + 1]], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1; for (let i = G(Math.min(a[0], b[0]) - r); i <= G(Math.max(a[0], b[0]) + r); i++) for (let j = G(Math.min(a[1], b[1]) - r); j <= G(Math.max(a[1], b[1]) + r); j++) { const x = X(i), y = X(j), t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / l2, 0, 1), d = Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy), I = j * n + i; if (d > r || d >= D[I]) continue; if (D[I] === 1e9) hit.push(I); D[I] = d; Z[I] = S[k] + (S[k + 1] - S[k]) * t } }
      const bed = o.d.bed ?? 'fe/ground_stones', B = bed ? this.beds.get(bed) ?? this.beds.set(bed, new Float32Array(n * n)).get(bed)! : null, soft = Math.min(bank, 70)
      if (!lake) for (const I of hit) {
        const d = D[I], s = Z[I]; let z: number; if (d < half) { const t = Math.min(1, (half - d) / (half * .6)); z = s - o.d.deep * t * (2 - t) + (((Math.imul(I + 7, 2654435761) >>> 16) % 1000) / 1000 - .5) * Math.min(7, o.d.deep * .14) * t /* a bed is never flat; q3map also breaks on long flat strips */; surf[I] = Math.max(surf[I], s) } else { const t = 1 - (d - half) / bank; z = s + (raw[I] - s) * (1 - t * t) }
        h[I] = Math.min(h[I], z); if (raw[I] < s && d < r) h[I] = Math.max(h[I], d < half ? -1e9 : Math.min(z, s + 4)); this.low = Math.min(this.low, h[I]); if (B) B[I] = Math.max(B[I], 255 * clamp(d < half ? 1 : 1 - (d - half) / soft, 0, 1))
        if (Math.abs(h[I] - raw[I]) > .01 || B && B[I] > 4) { const i = I % n, j = (I - i) / n; for (const a of i % 8 ? [i >> 3] : [(i >> 3) - 1, i >> 3]) for (const b of j % 8 ? [j >> 3] : [(j >> 3) - 1, j >> 3]) if (a >= 0 && b >= 0 && a < M && b < M) cut[b * M + a] = 1 }
      }
      /* behind the outline of the map the river is gone: it bends away behind a bank on which the trees of the border stand */
      const E = edgeOf(p), L = E && (E.d.cards?.length || E.d.deco && E.d.deco !== 'none') ? edgeLine(E) : []
      if (L.length > 3 && (!lake || E!.d.trim)) for (const I of hit) {
        const i = I % n, x = X(i), y = X((I - i) / n); if (inLine(x, y, L)) continue; const out = distToLine(x, y, L)[0], up = (a: number, b: number) => { const t = clamp((out - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, a = up(-30, 170), b = up(120, 620), side = D[I] < half ? 1 : 1 - ((D[I] - half) / bank) ** 2, top = Z[I] + 46 * a + (24 + (E!.d.hill ?? 0) * .5) * b
        const z = h[I] + (Math.max(h[I], top) - h[I]) * a * side; if (z <= h[I]) continue; h[I] = z; if (lake) mark(cut, I); if (B) B[I] *= 1 - a; if (z > Z[I] + 2) surf[I] = -1e9
      }
      this.rivers.push(q)
    }
    this.fine = h
  }
  /** trenches: `at` gives their floor, `bare` the land as it was before */
  trenches: Trench[] = []
  trench(x: number, y: number) { return this.trenches.length ? floorAt(this.trenches, x, y) : null }
  /** those roads, with the height at each of their points */
  ways: { o: Obj; P: XY[]; Z: number[] }[] = []
  /** Roads that go through a hill or lie lower than the land: a level bed, and sides as steep as was asked for. Where another road comes in, the side is easy to walk. */
  private carve(p: Project, L: Obj[], h: Float64Array, mark: (I: number) => void) {
    const n = this.n2, c = this.cell2, X = (i: number) => i * c - this.half, G = (v: number) => clamp(Math.round((v + this.half) / c), 0, n - 1), land = h.slice(), at = (x: number, y: number) => this.sample(land, x, y, n, c), bed = new Uint8Array(n * n), all = p.objs.filter(o => o.t === 'road' && !o.hidden)
    const Q = all.map(o => ({ o, P: linePts(o), w: halfRoad(o) })).filter(q => q.P.length > 1); let top = -Infinity; for (const z of land) top = Math.max(top, z); let bot = top; for (const z of land) bot = Math.min(bot, z)
    for (const o of L) {
      const P = densify(linePts(o), 64), half = halfRoad(o) + Math.max(26, c * 1.42), rise = sideRise(o.d), fill = o.d.through === 'cut', loop = isLoop(P), J = roadJoints(o, all), open = [0, P.length - 1].map((i, k) => !loop && !(J[k] && L.some(q => q !== o && (q.d.sunk ?? 0) > 0 && nearest(P[i][0], P[i][1], linePts(q)).d < halfRoad(q) + 80))) as [boolean, boolean]
      const Z = cutHeights(P, o.d, at, open), other = Q.filter(q => q.o !== o && q.P.some(a => nearest(a[0], a[1], P).d < q.w + half + 900)), lo = Math.min(...Z), hi = Math.max(...Z), r = half + Math.min(3000, Math.max(top - lo, fill ? hi - bot : 0) / Math.min(rise, .4) + 60), D = new Float32Array(n * n).fill(1e9), W = new Float32Array(n * n), hit: number[] = []
      for (let k = 0; k + 1 < P.length; k++) { const [a, b] = [P[k], P[k + 1]], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1; for (let i = G(Math.min(a[0], b[0]) - r); i <= G(Math.max(a[0], b[0]) + r); i++) for (let j = G(Math.min(a[1], b[1]) - r); j <= G(Math.max(a[1], b[1]) + r); j++) { const x = X(i), y = X(j), t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / l2, 0, 1), d = Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy), I = j * n + i; if (d > r || d >= D[I]) continue; if (D[I] === 1e9) hit.push(I); D[I] = d; W[I] = Z[k] + (Z[k + 1] - Z[k]) * t } }
      this.ways.push({ o, P, Z })
      const name = o.d.cutlook ?? 'normandy/ground/dirt_earthbase', B = name ? this.beds.get(name) ?? this.beds.set(name, new Float32Array(n * n)).get(name)! : null
      for (const I of hit) {
        const i = I % n, x = X(i), y = X((I - i) / n), was = h[I], e = D[I] - half; if (e > 0 && Math.abs(was - W[I]) <= e * Math.min(rise, .4) - 20) continue
        let k = rise; if (k > .4) for (const q of other) { const t = clamp((nearest(x, y, q.P).d - q.w - 20) / 90, 0, 1); k = Math.min(k, .4 + (rise - .4) * t * t * (3 - 2 * t)) }
        const z = cutBeside(was, W[I], e + uneven(x, y, e), k, fill && !bed[I]); if (e <= 0) bed[I] = 1; if (Math.abs(z - was) < .01) continue
        h[I] = z; this.low = Math.min(this.low, z); mark(I); if (B && Math.abs(z - was) > 1) { const v = 255 * clamp(Math.abs(z - was) / 14, 0, 1); if (v > B[I]) B[I] = v }
      }
    }
  }
  /** The bed of a lake. Its shore is the drawn line. From there the bed goes down, and on the other side the bank goes up to the land, on a hillside as an easy slope. The deep middle keeps the coarse net. */
  private pool(q: Course, A: { h: Float64Array; raw: Float64Array; surf: Float32Array; cut: Uint8Array; dug: Uint8Array; mark: (S: Uint8Array, I: number) => void; hit: number[]; D: Float32Array; Z: Float32Array; G: (v: number) => number; X: (i: number) => number }) {
    const { o, P } = q, { h, raw, surf, D, Z, G, X, hit } = A, n = this.n2, s = q.S[0], bank = o.d.bank ?? 120, drop = Math.max(4, o.d.drop ?? 20), deep = o.d.deep, xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
    let top = s, pit = s; for (let j = G(y0 - bank - 900); j <= G(y1 + bank + 900); j++) for (let i = G(x0 - bank - 900); i <= G(x1 + bank + 900); i++) { top = Math.max(top, raw[j * n + i]); pit = Math.min(pit, raw[j * n + i]) }
    const out = bank + clamp(Math.max(top - s - drop, pit < s ? s + 4 - pit : 0) / .6, 0, 900), r = Math.max(out, 200), wet = new Uint8Array(n * n)
    for (let k = 0; k + 1 < P.length; k++) { const [a, b] = [P[k], P[k + 1]], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1; for (let i = G(Math.min(a[0], b[0]) - r); i <= G(Math.max(a[0], b[0]) + r); i++) for (let j = G(Math.min(a[1], b[1]) - r); j <= G(Math.max(a[1], b[1]) + r); j++) { const x = X(i), y = X(j), t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / l2, 0, 1), d = Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy), I = j * n + i; if (d > r || d >= D[I]) continue; if (D[I] === 1e9) hit.push(I); D[I] = d } }
    let mid = 0; for (let j = G(y0); j <= G(y1); j++) for (const [a, b] of spans(P, X(j))) for (let i = G(a); i <= G(b); i++) { const x = X(i), I = j * n + i; if (x <= a || x >= b || wet[I]) continue; wet[I] = 1; if (D[I] === 1e9) { hit.push(I); D[I] = r } mid = Math.max(mid, D[I]) }
    const run = clamp(mid * .6, 8, Math.min(200, 40 + bank)), N = this.n, rough = new Float32Array(N * N), F = this.F; for (let j = Math.floor(G(y0) / F); j <= Math.ceil(G(y1) / F); j++) for (let i = Math.floor(G(x0) / F); i <= Math.ceil(G(x1) / F); i++) rough[j * N + i] = (((Math.imul(j * N + i + 7, 2654435761) >>> 16) % 1000) / 1000 - .5) * Math.min(7, deep * .14)
    const name = o.d.bed ?? 'fe/ground_stones', B = name ? this.beds.get(name) ?? this.beds.set(name, new Float32Array(n * n)).get(name)! : null, soft = Math.min(bank, 70)
    for (const I of hit) {
      const d = D[I], i = I % n, j = (I - i) / n; Z[I] = s; let plain = false
      if (wet[I]) { const t = Math.min(1, d / run); h[I] = s - deep * t * (2 - t) + this.sample(rough, X(i), X(j)) * t; surf[I] = s; plain = t === 1; if (B) B[I] = 255 }
      else { if (d > out) { D[I] = 1e9; continue } const t = 1 - Math.min(1, d / bank), z = s + drop * (1 - t * t) + Math.max(0, d - bank) * .6; h[I] = raw[I] < s ? Math.max(raw[I], s + 4 - Math.max(0, d - bank) * .6) : Math.min(raw[I], z); if (B) B[I] = Math.max(B[I], 255 * clamp(1 - d / soft, 0, 1)) }
      this.low = Math.min(this.low, h[I]); if (Math.abs(h[I] - raw[I]) > .01 || B && B[I] > 4) A.mark(plain ? A.dug : A.cut, I)
    }
  }
  /** how far the land goes on behind the field */
  reach = 0
  /** earth that stands against walls and houses */
  fills: Fill[] = []
  /** the level of every building site */
  sites = new Map<string, number>()
  /** how deep the river is here, 0 on dry land */
  deep(x: number, y: number) { if (!this.surf || !this.fine || this.deck(x, y) !== null) return 0; const i = clamp(Math.round((x + this.half) / this.cell2), 0, this.n2 - 1), j = clamp(Math.round((y + this.half) / this.cell2), 0, this.n2 - 1), I = j * this.n2 + i; return Math.max(0, this.surf[I] - this.fine[I]) }
  private dryR: { far: (x: number, y: number) => number }[] | null = null
  /** too deep for soldiers, in a river that keeps them out */
  drown(x: number, y: number) { const R = this.dryR ??= this.rivers.filter(q => q.o.d.dry).map(q => ({ far: wetFar(q.o, q.P) })); return R.length > 0 && this.deep(x, y) > 44 && R.some(q => q.far(x, y) < 48) }
  /** can a soldier wade here: no deeper than his hips, and in a lake not on its steep side */
  wade(x: number, y: number) { const d = this.deep(x, y); if (d > 44) return false; if (d <= 0 && !this.lakes.length) return true; return !this.lakes.some(q => { const f = nearest(x, y, q.P).d; if (f > 40 && !inLake(q.P, x, y)) return false; return [[16, 0], [0, 16]].some(([a, b]) => Math.abs(this.bare(x + a, y + b) - this.bare(x - a, y - b)) > 26) }) }
  /** the filled ones among the rivers */
  get lakes() { return this.rivers.filter(q => isLake(q.o)) }
  /** pavements stand on the ground: whatever is put there stands on them */
  walks: Run[] = []; private paved: ((x: number, y: number) => boolean) | null = null
  pave(p: Project, foot?: Footprint) {
    const B = p.objs.filter(o => (o.t === 'house' || o.t === 'building') && !o.hidden).flatMap(o => { const a = -o.yaw * Math.PI / 180, b = o.t === 'house' ? houseRects(o) : [foot?.(o)].filter(q => !!q); return b.length ? [{ o, b, c: Math.cos(a), s: Math.sin(a) }] : [] })
    this.walks = walkRuns(p.objs, (x, y) => B.some(q => { const dx = x - q.o.p[0], dy = y - q.o.p[1], u = dx * q.c - dy * q.s, v = dx * q.s + dy * q.c; return q.b.some(b => u > b[0] - 2 && u < b[2] + 2 && v > b[1] - 2 && v < b[3] + 2) })); this.paved = this.walks.length ? walkGrid(this.walks) : null
  }
  /** bridges: whatever is put on one stands on its deck */
  decks: Deck[] = []
  deck(x: number, y: number, pad = 0) { return this.decks.length ? deckAt(this.decks, x, y, pad) : null }
  at(x: number, y: number) { const z = this.deck(x, y); if (z !== null && (!this.floor || z < this.ref)) return z; const t = this.trench(x, y); if (t !== null) return t; return this.bare(x, y) + (this.paved && !this.floor && this.paved(x, y) ? RISE + 2 : 0) }
  /** as high as it was before the earth behind broken places was opened: what hangs on a wall is measured from there */
  before(x: number, y: number) { if (!this.fills.some(f => f.was)) return this.at(x, y); const d = this.deck(x, y); if (d !== null && (!this.floor || d < this.ref)) return d; const t = this.trench(x, y); if (t !== null) return t; let z = this.under(x, y); for (const f of this.fills) if (x >= f.box[0] && y >= f.box[1] && x <= f.box[2] && y <= f.box[3]) { const q = (f.was ?? f.at)(x, y); if (q !== null && q > z) z = q } return z + (this.paved && !this.floor && this.paved(x, y) ? RISE + 2 : 0) }
  bare(x: number, y: number) { let z = this.under(x, y); for (const f of this.fills) if (x >= f.box[0] && y >= f.box[1] && x <= f.box[2] && y <= f.box[3]) { const q = f.at(x, y); if (q !== null && q > z) z = q } return z }
  /** without the earth against walls and houses */
  private under(x: number, y: number) { return !this.floor && this.fine ? this.sample(this.fine, x, y, this.n2, this.cell2) : this.floor ? this.floor.at(x, y, this.ref) ?? (this.ref < 1e8 ? this.ref - 72 : 0) : this.sample(this.h, x, y) }
  /** look for floors around this height (only matters on original maps) */
  from(z: number) { this.ref = z + 72; return this }
  max(x: number, y: number, r: number) { return Math.max(this.at(x, y), this.at(x - r, y - r), this.at(x + r, y - r), this.at(x - r, y + r), this.at(x + r, y + r)) }
}
export interface Course { o: Obj; P: XY[]; S: number[]; half: number; ends: [boolean, boolean] }
/** the line of a river and the height of its water */
export function course(o: Obj, g: Ground, before: Course[] = []): Course {
  const P = linePts(o), N = P.length, half = isLake(o) ? 0 : o.d.w / 2, loop = isLoop(P), W = 4, ends: [boolean, boolean] = [false, false]
  if (g.floor) { g.from(o.p[2]); return { o, P, S: P.map(p => g.at(p[0], p[1]) + 3), half, ends } }
  const low = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l, y = (b[0] - a[0]) / l; return Math.min(...[-1, 0, 1].map(k => g.sample(g.h, p[0] + x * k * (half + 30), p[1] + y * k * (half + 30)))) })
  const win = (L: number[], f: (q: number[]) => number) => L.map((_, i) => f(L.slice(Math.max(0, i - W), i + W + 1))), drop = o.d.drop ?? 20
  let S = win(win(low, q => Math.min(...q)), q => q.reduce((a, b) => a + b, 0) / q.length).map(v => v - drop)
  if (o.d.level === 'flat' || loop) { const m = Math.min(...S); S = S.map(() => m) } else if (S[0] >= S[N - 1]) for (let i = 1; i < N; i++) S[i] = Math.min(S[i], S[i - 1]); else for (let i = N - 2; i >= 0; i--) S[i] = Math.min(S[i], S[i + 1])
  S = S.map(v => v + (o.p[2] || 0))
  // where it runs into another river both have the same water
  ;[0, N - 1].forEach((e, k) => { for (const q of before) { const m = nearest(P[e][0], P[e][1], q.P); if (loop || (isLake(q.o) ? wetFar(q.o, q.P)(P[e][0], P[e][1]) : m.d - q.half) > 40) continue; ends[k] = true; const z = q.S[m.i] + ((q.S[m.i + 1] ?? q.S[m.i]) - q.S[m.i]) * m.t, r = Math.min(N - 1, 12); for (let j = 0; j <= r; j++) { const i = k ? e - j : j, t = j / Math.max(1, r); S[i] = z + (S[i] - z) * t } break } })
  return { o, P, S, half, ends }
}
/** the water of a river: what one sees, and the body one wades in */
export function riverPrims(o: Obj, g: Ground, shown = false): Prim[] {
  const q = g.rivers.find(r => r.o.id === o.id) ?? course(o, g); let { P, S } = q; const { half } = q; if (P.length < 2) return []
  if (isLake(o)) return lakePrims(q, g, shown)
  const out: Prim[] = [], over = g.floor ? 0 : Math.min(40, (o.d.bank ?? 120) * .45), loop = isLoop(P), far = half + over
  if (!loop && !g.floor) { const add = (a: XY, b: XY): XY => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, L = g.half - 1; return [clamp(a[0] + (a[0] - b[0]) / l * far, -L, L), clamp(a[1] + (a[1] - b[1]) / l * far, -L, L)] }; if (!q.ends[0]) { P = [add(P[0], P[1]), ...P]; S = [S[0], ...S] } if (!q.ends[1]) { const n = P.length; P = [...P, add(P[n - 1], P[n - 2])]; S = [...S, S[n - 1]] } }
  // a branch ends at the edge of the river it runs into
  q.ends.forEach((e, k) => { if (!e) return; const tip = k ? P[P.length - 1] : P[0], m = g.rivers.find(r => r !== q && wetFar(r.o, r.P)(tip[0], tip[1]) <= 40); if (!m) return; const D = densify(P, 16); S = D.map(v => { const n = nearest(v[0], v[1], P); return S[n.i] + ((S[n.i + 1] ?? S[n.i]) - S[n.i]) * n.t }); P = D; const far = wetFar(m.o, m.P), inside = (v: XY) => far(v[0], v[1]) < -24; while (P.length > 2 && inside(k ? P[P.length - 1] : P[0])) { P = k ? P.slice(0, -1) : P.slice(1); S = k ? S.slice(0, -1) : S.slice(1) } })
  const N = P.length, cols = Math.max(2, Math.min(8, Math.ceil(far * 2 / 256) + 1)), side = P.map((p, i) => { const a = i ? P[i - 1] : loop ? P[N - 2] : p, b = i < N - 1 ? P[i + 1] : loop ? P[1] : p, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] as XY })
  let L = 0; const rows = P.map((p, i) => { if (i) L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); return Array.from({ length: cols }, (_, j) => { const c = (j / (cols - 1) * 2 - 1) * far, x = p[0] + side[i][0] * c, y = p[1] + side[i][1] * c; return [x, y, g.floor ? g.at(x, y) + 3 : S[i], L / 256, c / 256, 255, 255, 255, 255] as PVert }) })
  for (let i = 0; i < rows.length - 1; i += 12) out.push(...keepGround([new Patch(o.d.tex, rows.slice(i, i + 13), 8).up()], g.gone))
  if (g.floor || shown) return out
  // straight and level stretches are one body
  const keep = [0]; for (let i = 1; i < N - 1; i++) { const a = keep[keep.length - 1], l = Math.hypot(P[i + 1][0] - P[a][0], P[i + 1][1] - P[a][1]) || 1; let bad = i - a >= 16; for (let k = a + 1; k <= i && !bad; k++) { const t = Math.hypot(P[k][0] - P[a][0], P[k][1] - P[a][1]) / l; bad = Math.abs((P[k][0] - P[a][0]) * (P[i + 1][1] - P[a][1]) - (P[k][1] - P[a][1]) * (P[i + 1][0] - P[a][0])) / l > 6 || Math.abs(S[k] - S[a] - (S[i + 1] - S[a]) * t) > 2 } if (bad) keep.push(i) } keep.push(N - 1)
  for (let k = 0; k + 1 < keep.length; k++) {
    const i = keep[k], j = keep[k + 1], a = P[i], b = P[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 8) continue
    const e = (p: XY, s: XY, c: number): XY => [Math.round(p[0] + s[0] * c), Math.round(p[1] + s[1] * c)], C = hull([e(a, side[i], -far), e(b, side[j], -far), e(b, side[j], far), e(a, side[i], far)]); if (C.length < 3) continue
    const z = (v: XY) => S[i] - 1 + (S[j] - S[i]) * ((v[0] - a[0]) * (b[0] - a[0]) + (v[1] - a[1]) * (b[1] - a[1])) / l / l
    out.push(prism(C, Math.floor(Math.min(S[i], S[j]) - o.d.deep - 24), Math.abs(S[i] - S[j]) < .5 ? Math.min(S[i], S[j]) - 1 : C.map(z), 'common/water'))
  }
  return out
}
/** the water of a lake: a level sheet and the bodies one wades in */
function lakePrims(q: Course, g: Ground, shown: boolean): Prim[] {
  const rings = [0, 640, 1792, g.reach / 2 + 512, g.reach]
  const { o, P, S } = q, s = S[0], H = g.half - 1, step = g.floor ? 64 : 256, waves = o.d.tex === 'sfx/ship_ocean' /* its swell draws back from the shore */, L = slabs(P, g.floor ? 0 : Math.min(waves ? 160 : 40, (o.d.bank ?? 120) * .45)), A = g.floor ? L : within(L, H), sheet: Patch[] = [], far: Patch[] = [], out: Prim[] = [], V = (x: number, y: number, z = s) => [x, y, z, x / 256, -y / 256, 255, 255, 255, 255] as PVert
  for (const [y0, y1, a, b, c, d] of A) {
    const nu = Math.max(1, Math.ceil(Math.max(b - a, d - c) / step)), nv = Math.max(1, Math.ceil((y1 - y0) / step)), at = (u: number, v: number) => { const t = v / nv, l = a + (c - a) * t, r = b + (d - b) * t, x = l + (r - l) * u / nu, y = y0 + (y1 - y0) * t; return V(x, y, g.floor ? g.at(x, y) + 3 : s) }
    for (let u = 0; u < nu; u += 8) for (let v = 0; v < nv; v += 8) sheet.push(new Patch(o.d.tex, Array.from({ length: Math.min(8, nu - u) + 1 }, (_, i) => Array.from({ length: Math.min(8, nv - v) + 1 }, (_, j) => at(u + i, v + j))), 8).up())
  }
  out.push(...keepGround(sheet, g.gone)); if (g.floor) return out
  // a sea that reaches the end of the field goes on behind it, until the land far away comes up again
  const on = (a: XY, b: XY) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 256); if (l > 4) for (let u = 0; u < n; u += 8) far.push(new Patch(o.d.tex, Array.from({ length: Math.min(8, n - u) + 1 }, (_, i) => { const t = (u + i) / n; return rings.map(k => V((a[0] + (b[0] - a[0]) * t) * (1 + k / H), (a[1] + (b[1] - a[1]) * t) * (1 + k / H))) }), 64).up()) }
  for (const [y0, y1, a, b, c, d] of A) { if (y0 <= -H) on([a, y0], [b, y0]); if (y1 >= H) on([c, y1], [d, y1]); if (a <= -H && c <= -H) on([a, y0], [c, y1]); if (b >= H && d >= H) on([b, y0], [d, y1]) }
  out.push(...keepGround(far, g.gone, false)); if (shown) return out
  for (const [y0, y1, a, b, c, d] of A) { const C = hull(([[a, y0], [b, y0], [d, y1], [c, y1]] as XY[]).map(p => [Math.round(p[0]), Math.round(p[1])] as XY)); if (C.length > 2) out.push(prism(C, Math.floor(s - o.d.deep - 24), s - 1, 'common/water')) }
  return out
}
/** convex outline, counter clockwise, without points that lie on a side */
function hull(P: XY[]): XY[] { const Q = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (L: XY[]) => { const o: XY[] = []; for (const p of L) { while (o.length > 1) { const a = o[o.length - 2], b = o[o.length - 1]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 24) break; o.pop() } o.push(p) } o.pop(); return o }; return [...half(Q), ...half(Q.reverse())] }
export const worldPos = (g: Ground, o: { p: Vec }): V3 => g.floor ? [o.p[0], o.p[1], o.p[2] + liftOf(o as Obj)] : [o.p[0], o.p[1], (hung(o as Obj) ? g.before(o.p[0], o.p[1]) : g.at(o.p[0], o.p[1])) + o.p[2] + liftOf(o as Obj)]
/** it hangs on a wall */
const hung = (o: { t?: string; d?: Record<string, any> }) => o.t === 'brk' || o.t === 'window' || (o.t === 'prop' || o.t === 'camp') && !!o.d?.host

/** q3map numbers the corners of one surface with 16 bits and joins everything of one texture: ground of more than about 10900 triangles breaks it.
 *  Parts of a texture that is used too often get names of their own; `name` makes them. Returns nothing, renames in place. */
export function splitGround(P: Patch[], name: (sh: string, k: number) => string | null, max = 8000) {
  const by = new Map<string, { q: Patch; n: number; c: XY }[]>()
  for (const q of P) { const a = q.rows[0][0], z = q.rows.at(-1)!.at(-1)!; (by.get(q.sh) ?? by.set(q.sh, []).get(q.sh)!).push({ q, n: (q.rows.length - 1) * (q.rows[0].length - 1) * 2, c: [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2] }) }
  for (const [sh, L] of by) {
    let k = 0
    const cut = (l: typeof L) => {
      const sum = l.reduce((s, x) => s + x.n, 0)
      if (sum > max && l.length > 1) { const w = [0, 1].map(i => Math.max(...l.map(x => x.c[i])) - Math.min(...l.map(x => x.c[i]))), ax = w[0] >= w[1] ? 0 : 1; l.sort((a, b) => a.c[ax] - b.c[ax] || a.c[1 - ax] - b.c[1 - ax]); let s = 0, m = 0; while (m < l.length - 1 && s + l[m].n <= sum / 2) s += l[m++].n; m = Math.max(1, m); cut(l.slice(0, m)); cut(l.slice(m)); return }
      const n = k++ ? name(sh, k) : null; if (n) for (const x of l) x.q.sh = n
    }
    cut(L)
  }
}
/** Layers of the mountains. They are drawn after everything else on the ground, so they stay away from roads, water and what was painted by hand */
export function layersOf(p: Project, g: Ground): MountLay[] {
  if (!g.mount) return []; const T = p.terrain, free = new Float32Array(g.h.length).fill(1)
  for (const w of T.w) for (let i = 0; i < free.length; i++) if (w[i]) free[i] *= 1 - w[i] / 255
  for (const o of p.objs) if ((o.t === 'road' || o.t === 'river') && !o.hidden) { const P = linePts(o), road = o.t === 'road', r = road ? halfRoad(o) + 70 : o.d.bank ?? 120, far = road ? (x: number, y: number) => distToLine(x, y, P)[0] : wetFar(o, P); if (P.length > 1) g.near(P, r + 200 + (road ? 0 : o.d.w / 2), (i, x, y) => { free[i] = Math.min(free[i], clamp((far(x, y) - r) / 200, 0, 1)) }) }
  return mountLays(g.n, g.cell, g.h, g.mount, g.snowy!, /snow/.test(T.paint[0]), free, g.stony)
}
export function terrainPatches(p: Project, g: Ground): Patch[] {
  if (p.base) return []
  const out: Patch[] = [], T = p.terrain, n = g.n, S = 8, X = (i: number) => i * g.cell - g.half
  const patch = (sh: string, a: number, b: number, lift: number, al: (i: number) => number, sc: number) => {
    const rows: PVert[][] = []
    for (let i = a; i <= Math.min(a + S, n - 1); i++) { const r: PVert[] = []; for (let j = b; j <= Math.min(b + S, n - 1); j++) { const k = j * n + i; r.push([X(i), X(j), g.h[k] + lift, X(i) / sc, -X(j) / sc, 255, 255, 255, al(k)]) } rows.push(r) }
    out.push(new Patch(sh, rows, 8).up())
  }
  // beside and in a river the ground has a finer net; its other squares there only repeat the coarse one
  const F = g.F, f = g.fine, N2 = g.n2, M = f ? Math.ceil((N2 - 1) / 8) : 0, Y = (i: number) => i * g.cell2 - g.half
  const ML = layersOf(p, g), up = ML.length ? .25 : 0
  // all at one height: a layer above another would throw a shadow on it
  const hill = (L: typeof ML, a: number, b: number, lift: number) => L.forEach(l => { let any = false; for (let i = a; i <= Math.min(a + S, n - 1) && !any; i++) for (let j = b; j <= Math.min(b + S, n - 1); j++) if (l.w[j * n + i] > 4) { any = true; break } if (!any) return
    const rows: PVert[][] = []; for (let i = a; i <= Math.min(a + S, n - 1); i++) { const r: PVert[] = []; for (let j = b; j <= Math.min(b + S, n - 1); j++) { const k = j * n + i; r.push([X(i), X(j), g.h[k] + lift, ...mountUv(l, X(i), X(j), g.h[k]), 255, 255, 255, Math.round(l.w[k])]) } rows.push(r) } out.push(new Patch(l.sh, rows, 8).up()) })
  const small = (u: number, v: number) => {
    const cutHere = !!g.cut![v * M + u], st = cutHere ? 1 : F, I: number[] = [], J: number[] = []; for (let k = 0; k <= 8; k += st) { if (u * 8 + k < N2) I.push(u * 8 + k); if (v * 8 + k < N2) J.push(v * 8 + k) } if (I.length < 2 || J.length < 2) return
    const lay = (sh: string, lift: number, al: (i: number, j: number) => number, must = false, uv?: (x: number, y: number, z: number) => [number, number]) => { let any = must; const rows = I.map(i => J.map(j => { const a = Math.round(al(i, j)); if (a > 4) any = true; return [Y(i), Y(j), f![j * N2 + i] + lift, ...(uv ? uv(Y(i), Y(j), f![j * N2 + i]) : [Y(i) / 256, -Y(j) / 256]), 255, 255, 255, a] as PVert })); if (any) out.push(new Patch(sh, rows, 8).up()) }
    lay(T.paint[0], 0, () => 255, true)
    if (T.slope) { const lim = T.slopeA ?? 25, h = (i: number, j: number) => f![clamp(j, 0, N2 - 1) * N2 + clamp(i, 0, N2 - 1)]; lay(T.slope, .25, (i, j) => { const c = h(i, j), d = Math.max(Math.abs(h(i + st, j) - c), Math.abs(c - h(i - st, j)), Math.abs(h(i, j + st) - c), Math.abs(c - h(i, j - st))) / (g.cell2 * st); return 255 * clamp((Math.atan(d) * 180 / Math.PI - lim + 7) / 10, 0, 1) }) }
    const on = (L: typeof ML, lift: number) => L.forEach(l => lay(l.sh, lift, (i, j) => g.sample(l.w, Y(i), Y(j)), false, (x, y, z) => mountUv(l, x, y, z)))
    on(ML, .5); T.paint.slice(1).forEach((sh, l) => lay(sh, .5 + up + l * .25, (i, j) => g.sample(T.w[l], Y(i), Y(j))))
    let l = 0; for (const [sh, w] of g.beds) lay(sh, 1.5 + up + l++ * .25, (i, j) => w[j * N2 + i])
  }
  for (let a = 0; a < n - 1; a += S) for (let b = 0; b < n - 1; b += S) {
    if (f) { let any = false; for (let u = 0; u < F && !any; u++) for (let v = 0; v < F; v++) if (g.cut![(b * F / 8 + v) * M + a * F / 8 + u] || g.dug![(b * F / 8 + v) * M + a * F / 8 + u]) { any = true; break } if (any) { for (let u = 0; u < F; u++) for (let v = 0; v < F; v++) if (a * F / 8 + u < M && b * F / 8 + v < M) small(a * F / 8 + u, b * F / 8 + v); continue } }
    patch(T.paint[0], a, b, 0, () => 255, 256)
    if (T.slope) { // steep ground gets its own look
      const lim = T.slopeA ?? 25, st = (k: number) => { const i = k % n, j = (k - i) / n, h = (x: number, y: number) => g.h[Math.max(0, Math.min(n - 1, y)) * n + Math.max(0, Math.min(n - 1, x))], d = Math.max(Math.abs(h(i + 1, j) - g.h[k]), Math.abs(g.h[k] - h(i - 1, j)), Math.abs(h(i, j + 1) - g.h[k]), Math.abs(g.h[k] - h(i, j - 1))) / g.cell, q = Math.atan(d) * 180 / Math.PI; return Math.round(255 * Math.max(0, Math.min(1, (q - lim + 7) / 10))) }
      let any = false; for (let i = a; i <= Math.min(a + S, n - 1) && !any; i++) for (let j = b; j <= Math.min(b + S, n - 1); j++) if (st(j * n + i) > 4) { any = true; break }
      if (any) patch(T.slope, a, b, .25, st, 256)
    }
    hill(ML, a, b, .5)
    T.paint.slice(1).forEach((sh, l) => {
      const w = T.w[l]; let any = false
      for (let i = a; i <= Math.min(a + S, n - 1) && !any; i++) for (let j = b; j <= Math.min(b + S, n - 1); j++) if (w[j * n + i] > 4) { any = true; break }
      if (any) patch(sh, a, b, .5 + up + l * .25, k => w[k], 256)
    })
  }
  return g.fills.length ? [...cutGround(out, groundOf(p)), ...fillPatches(p, g)] : cutGround(out, groundOf(p))
}
/** how far the land goes on behind the edge of the playing field: until the fog has closed, as far as the compiler can take */
export const farReach = (p: Project, half: number) => p.base ? 0 : Math.ceil(clamp((p.env.fog || 9000) - half * .5, 3072, 10240) / 1024) * 1024
/** Ground outside the playing field, only to be looked at. Its inner edge has the corners of the field, further out it becomes level. */
export function farGround(p: Project, g: Ground): Patch[] {
  const far = farReach(p, g.half); if (!far) return []
  const T = p.terrain, f = g.fine, n = f ? g.n2 : g.n, c = f ? g.cell2 : g.cell, h = f ?? g.h, H = g.half, m = n - 1, ring: [number, number][] = []
  // fine steps only where a river crosses the edge: many thin strips are too much for the compiler
  const M = f ? Math.ceil(m / 8) : 0, side = (at: (k: number) => [number, number]) => { for (let k = 0; k < m;) { const [i, j] = at(k + .5), thin = f && g.cut![Math.min(M - 1, Math.floor(j / 8)) * M + Math.min(M - 1, Math.floor(i / 8))]; ring.push(at(k)); k += f && !thin ? g.F : 1 } }
  side(k => [k, 0]); side(k => [m, k]); side(k => [m - k, m]); side(k => [0, m - k])
  const sea = g.lakes, open = ring.map(([i, j]) => sea.some(q => inLake(q.P, (i * c - H) * .998, (j * c - H) * .998))), mean = ring.reduce((s, [i, j]) => s + h[j * n + i], 0) / ring.length, D = [0, 640, 1792, far / 2 + 512, far], out: Patch[] = []
  const lay = (sh: string, lift: number, al: (i: number, j: number) => number, base = false, uv?: (x: number, y: number, z: number) => [number, number]) => {
    for (let k = 0; k < ring.length; k += 8) {
      const L = Array.from({ length: 9 }, (_, q) => ring[(k + q) % ring.length]).slice(0, Math.min(9, ring.length - k + 1)), a = L.map(([i, j]) => al(i, j)); if (!base && !a.some(v => v > 4)) continue
      const R = (base ? D : D.slice(0, 3)).map((d, r) => L.map(([i, j], q) => { const x = (i * c - H) * (1 + d / H), y = (j * c - H) * (1 + d / H), t = open[(k + q) % ring.length] ? 0 /* the sea goes on to the horizon */ : clamp(d / 1792, 0, 1), z = h[j * n + i], Z = z + (mean - z) * t * t * (3 - 2 * t); return [x, y, Z + lift, ...(uv ? uv(x, y, Z) : [x / 256, -y / 256]), 255, 255, 255, base ? 255 : Math.round(a[q] * [1, .6, 0][r])] as PVert }))
      out.push(new Patch(sh, R, 64).up())
    }
  }
  lay(T.paint[0], 0, () => 255, true); layersOf(p, g).forEach(l => lay(l.sh, .5 + (T.paint.length - 1) * .25, (i, j) => g.sample(l.w, i * c - H, j * c - H), false, (x, y, z) => mountUv(l, x, y, z))); T.paint.slice(1).forEach((sh, l) => lay(sh, .5 + l * .25, (i, j) => g.sample(T.w[l], i * c - H, j * c - H)))
  if (f) { let l = 0; for (const [sh, w] of g.beds) lay(sh, 1.5 + l++ * .25, (i, j) => w[j * n + i]) }
  return keepGround(out, g.gone, false)
}
/** resample a line so that no step is longer than s */
export function densify(P: [number, number][], s: number) { const o: [number, number][] = [P[0]]; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / s)); for (let j = 1; j <= k; j++) o.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]) } return o }
export interface Joint { p: XY; side: boolean; w: number; /** the road met has pavements */ k?: boolean; P: XY[] }
/** where the two ends of a road meet another road: on its side or at its end */
interface Meet { m: XY; /** both roads arrive along this line, each in its own direction */ t: XY; w: number; from: number; to: Obj; /** the other road meets with its last point */ last: boolean }
const uvec = (a: XY, b: XY): XY => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
/** roads that end at each other, first and last end of every road: the point and the direction both of them end with, so their edges meet and no wedge stays open. Only when each end is the nearest to the other */
export function roadMeets(roads: Obj[]): Map<string, [Meet | null, Meet | null]> {
  const T = roads.filter(q => !q.hidden && q.t === 'road').flatMap(q => { const P = linePts(q); return P.length < 2 || isLoop(P) ? [] : [{ q, last: false, p: P[0], d: uvec(P[1], P[0]) }, { q, last: true, p: P[P.length - 1], d: uvec(P[P.length - 2], P[P.length - 1]) }] }), out = new Map<string, [Meet | null, Meet | null]>()
  type Tip = typeof T[0]; const gap = (a: Tip, b: Tip) => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]), near = (a: Tip) => { let r: Tip | null = null, best = 1e9; for (const b of T) { if (b.q.id === a.q.id) continue; const d = gap(a, b); if (d < best && d < Math.min(halfRoad(a.q), halfRoad(b.q)) + 40) { best = d; r = b } } return r }, N = new Map(T.map(a => [a, near(a)]))
  for (const a of T) {
    const b = N.get(a), r = out.get(a.q.id) ?? [null, null]; out.set(a.q.id, r); if (!b || N.get(b) !== a) continue
    if (a.d[0] * b.d[0] + a.d[1] * b.d[1] > -.17) continue // sharper than about 100 degrees: they lie over each other as before
    r[a.last ? 1 : 0] = { m: [(a.p[0] + b.p[0]) / 2, (a.p[1] + b.p[1]) / 2], t: uvec(b.d, a.d), w: (a.q.d.w + b.q.d.w) / 2, from: Math.max(110, Math.max(halfRoad(a.q), halfRoad(b.q)) * 1.3), to: b.q, last: b.last }
  }
  return out
}
const lenOf = (P: XY[]) => P.reduce((s, q, i) => i ? s + Math.hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1]) : 0, 0)
/** roads joined end to end carry one picture: which way it runs on this one and where it starts. The first road drawn decides, so no edge changes sides at a joint */
export function roadRun(o: Obj, roads: Obj[], M = roadMeets(roads)): { dir: 1 | -1; at: number } {
  const seen = new Set([o.id]); let root = o; for (const e of [0, 1]) for (let q = o, k = e; ;) { const m = M.get(q.id)?.[k]; if (!m || seen.has(m.to.id)) break; seen.add(m.to.id); if (roads.indexOf(m.to) < roads.indexOf(root)) root = m.to; q = m.to; k = m.last ? 0 : 1 }
  const len = (q: Obj) => lenOf(roadLine(q, roads, undefined, M)), fit = (q: Obj) => lookOf(q).fit ? laneOf(q) * 2 : 1; if (root === o) return { dir: 1, at: 0 }
  for (const e of [1, 0]) { const been = new Set([root.id]); let q = root, k = e, dir: 1 | -1 = 1, at = 0; for (;;) { const m = M.get(q.id)?.[k]; if (!m || been.has(m.to.id)) break; been.add(m.to.id); const v = (at + (k ? dir * len(q) : 0)) * fit(m.to) / fit(q), u = (k ? dir : -dir) as 1 | -1; dir = (m.last ? -u : u) as 1 | -1; at = m.last ? v + u * len(m.to) : v; q = m.to; k = m.last ? 0 : 1; if (q === o) return { dir, at } } }
  return { dir: 1, at: 0 }
}
export function roadJoints(o: Obj, roads: Obj[]): (Joint | null)[] {
  const P = linePts(o); return [P[0], P[P.length - 1]].map(e => { let r: Joint | null = null, best = 1e9; if (P.length < 2 || isLoop(P)) return null; for (const q of roads) { if (q === o || q.id === o.id || q.hidden || q.t !== 'road') continue; const Q = linePts(q); if (Q.length < 2) continue; const n = nearest(e[0], e[1], Q); if (n.d > halfRoad(q) + 70 || n.d >= best) continue; best = n.d; const tip = !isLoop(Q) && Math.min(Math.hypot(n.p[0] - Q[0][0], n.p[1] - Q[0][1]), Math.hypot(n.p[0] - Q[Q.length - 1][0], n.p[1] - Q[Q.length - 1][1])) < 40; r = { p: n.p, side: !tip, w: q.d.w, k: walkOf(q) > 0, P: Q } } return r })
}
const lookOf = (o: Obj) => roadLook(o.d.tex || (LINEMAT[o.d.line] ?? LINEMAT.dirtroad).top, !!o.d.turn)
/** half the width of one lane */
/** the strip between two lanes. 36 was put there by itself up to 0.50 and only looked like a crack: it counts as none */
export const midOf = (o: Obj): number => o.d.mid === undefined || o.d.mid === 36 ? 0 : o.d.mid
/** lanes with nothing between them lie over each other by this part, so that their soft sides hide no crack */
const lapOf = (o: Obj): number => midOf(o) || hardRoad(o) ? 0 : .24
export const laneOf = (o: Obj) => o.d.twin ? Math.max(12, midOf(o) ? (o.d.w - Math.min(midOf(o), o.d.w * .6)) / 4 : o.d.w * (1 + lapOf(o)) / 4) : o.d.w / 2
/** a road whose look cannot fade at the sides */
const hardRoad = (o: Obj) => { const q = lookOf(o); return walkOf(o) > 0 || q.g !== 'soft' && !q.own }
/** the middle line of a road, whose ends run on to the middle of the road they meet */
export function roadLine(o: Obj, roads: Obj[], J = roadJoints(o, roads), M = roadMeets(roads)): XY[] {
  const P = linePts(o); if (P.length < 2) return []; const reach = (Q: XY[], q: Joint | null) => { if (!q) return Q; const e = Q[Q.length - 1], d = Math.hypot(q.p[0] - e[0], q.p[1] - e[1]); return d < 1 ? Q : [...(d < 72 && Q.length > 2 ? Q.slice(0, -1) : Q), q.p] }
  const meet = (Q: XY[], last: boolean): XY[] | null => { const e0 = M.get(o.id)?.[last ? 1 : 0]; if (!e0) return null; const { m, t } = e0; let n = Q.length - 1, l = 0; const all = Q.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - Q[i][0], q[1] - Q[i][1]), 0), r = Math.min(e0.from, all * .45); while (n > 0 && l < r) { l += Math.hypot(Q[n][0] - Q[n - 1][0], Q[n][1] - Q[n - 1][1]); n-- }
    const f = l > r ? (l - r) / Math.hypot(Q[n + 1][0] - Q[n][0], Q[n + 1][1] - Q[n][1]) : 0, a: XY = [Q[n][0] + (Q[n + 1][0] - Q[n][0]) * f, Q[n][1] + (Q[n + 1][1] - Q[n][1]) * f], d = uvec(Q[n], Q[n + 1]), e: XY = [m[0] - t[0] * 6, m[1] - t[1] * 6], k = Math.hypot(e[0] - a[0], e[1] - a[1]), C: XY[] = []
    for (let i = 0; i <= 8; i++) { const s = i / 8, h = (x: 0 | 1) => (2 * s ** 3 - 3 * s * s + 1) * a[x] + (s ** 3 - 2 * s * s + s) * k * d[x] + (3 * s * s - 2 * s ** 3) * e[x] + (s ** 3 - s * s) * k * t[x]; C.push([h(0), h(1)]) } return [...Q.slice(0, f < .02 ? n : n + 1), ...C, m] }
  const A = meet(P, true) ?? reach(P, J[1]), R = A.slice().reverse(); return (meet(R, false) ?? reach(R, J[0])).reverse()
}
/** looks for a road */
export const ROADTEX: [string, [string, string]][] = ROADS.map(q => [q.sh, q.l as [string, string]])
export function roadPatches(o: Obj, g: Ground, objs: Obj[] = []): Patch[] {
  const roads = objs.filter(q => q.t === 'road' && !q.hidden), J = roadJoints(o, roads), meets = roadMeets(roads), run = roadRun(o, roads, meets); let P = roadLine(o, roads, J, meets); if (P.length < 2) return []
  g.from(o.p[2])
  const look = lookOf(o), kerb = walkOf(o) > 0, soft = !hardRoad(o), w = o.d.w / 2, half = look.half !== undefined, cols = half ? [-1, -.62, 0, .62, 1] : soft ? [-1, -.62, -.2, .2, .62, 1] : [-1, -.6, -.2, .2, .6, 1], al = cols.map(c => !soft ? 255 : Math.abs(c) === 1 ? look.own && look.fit ? 90 : 0 : Math.abs(c) > .5 ? look.own ? 255 : 235 : 255), loop = isLoop(P)
  // earth ends at the kerb of a paved road
  const paved = soft ? roads.filter(q => q.id !== o.id && hardRoad(q)).map(q => ({ P: linePts(q), w: q.d.w / 2 })).filter(q => q.P.length > 1 && P.some(p => nearest(p[0], p[1], q.P).d < q.w + w + 64)) : []
  const held = heldRoad(o), low = (x: number, y: number) => floorAt(g.trenches, x, y, 8) ?? g.bare(x, y)
  P = densify(P, held || J.some(q => q?.side) || paved.length ? 24 : 64)
  // a side road lies under the road it joins; roads that cross never lie in the same plane
  const lift = 2.2 + (J.some(q => q?.side) ? 0 : .75) + (Math.max(0, roads.findIndex(q => q.id === o.id)) % 3) * .25
  const M = kerb ? [] : meets.get(o.id) ?? [], fitW = (x: number, y: number) => { let k = 1; for (const q of M) if (q) { const s = Math.max(0, 1 - Math.hypot(x - q.m[0], y - q.m[1]) / Math.max(q.from, 160)); k += (q.w / o.d.w - 1) * s * s * (3 - 2 * s) } return k }
  // the mouth of a side road grows wider, but not between kerbs
  const mouth = (x: number, y: number) => { let k = 1; for (const q of J) if (q?.side && !q.k && !kerb) { const d = nearest(x, y, q.P).d - q.w / 2, r = Math.max(60, w * .9); if (d < r) k = Math.max(k, d < 0 ? 1 + .85 * Math.max(0, 1 + d / (q.w / 2)) : 1 + .85 * (1 - d / r) ** 2) } return k }
  // two lanes: the same picture twice, side by side in the width of the road
  const lane = laneOf(o), sides = o.d.twin ? [-1, 1] : [0], N = P.length, ends = new Set([0, N - 1]), F = frames(P).map((f, i) => ({ ...f, i })).filter(f => ends.has(f.i) || [1, -1].every(c => nearest(f.p[0] + f.nx * c * w, f.p[1] + f.ny * c * w, P).d > w - 1.5)), laid: PVert[][][] = sides.map(sd => F.map(({ i, ...f }) => {
    const p = f.p, k = mouth(p[0], p[1]) * fitW(p[0], p[1]), end = soft && !loop && (i === 0 && !J[0] || i === N - 1 && !J[1]) ? 0 : 1
    return cols.map((c, j) => { const e = sd ? sd * (1 - lane / w) + c * lane / w : c, x = p[0] + f.nx * e * w * k, y = p[1] + f.ny * e * w * k; let z = held ? low(x, y) : g.bare(x, y); if (!held) for (const q of [-28, 28]) z = Math.max(z, g.bare(x + q, y) - 2, g.bare(x, y + q) - 2); const u = paved.reduce((s, q) => Math.min(s, Math.max(0, Math.min(1, (nearest(x, y, q.P).d - q.w + 26) / 24))), 1) * (soft ? J.reduce((s, q) => q?.side ? Math.min(s, Math.max(0, Math.min(1, (nearest(x, y, q.P).d - q.w * .12) / (q.w * .3)))) : s, 1) : 1); return [x, y, z + lift + (sd > 0 && lapOf(o) ? .3 : 0), ...(look.fit ? roadUV(look, run.at + run.dir * f.l, run.dir * c, lane * 2, kerb && !sd) : roadUV(look, run.at + run.dir * f.l, run.dir * c * k, lane * 2)), 255, 255, 255, Math.round(al[j] * end * u)] as PVert })
  }))
  const top = soft && look.own ? look.own : look.sh, out: Patch[] = []; for (const rows of laid) for (let i = 0; i < rows.length - 1; i += 12) out.push(new Patch(top, rows.slice(i, i + 13), 8).up())
  return keepGround([...out, ...(kerb ? walkPatches(o, g.walks, (x, y) => g.bare(x, y)) : [])], g.decks.length ? (x, y) => g.gone(x, y) || g.deck(x, y, -6) !== null : g.gone)
}

export interface Placed { model: string; p: V3; ang: [number, number, number]; scale: number; solid: boolean; /** half the width of what stops men: the leaves of a shrub reach much further than its stems */ core?: number; /** men walk through: the stem that the game itself has in the model goes too */ air?: boolean }
/** a row whose inside is sown as well closes by itself */
const shut = (o: Obj): Obj => o.d.fill && GROWS(o.d) && o.d.pts?.length > 2 && !o.d.closed ? { ...o, d: { ...o.d, closed: true } } : o
export function rowModels(o: Obj, g: Ground, /** wider steps when there would be too many */ wide = 1): Placed[] {
  const r0 = ROW[o.d.line]; if (!r0) return []; const thick = GROWS(o.d) ? clamp(o.d.dens ?? 100, 20, 400) / 100 : 1, r = wide > 1 || thick !== 1 ? { ...r0, step: r0.step * wide / thick, jit: r0.jit * Math.min(1, 1 / thick) } : r0; o = shut(o)
  g.from(o.p[2])
  let P = linePts(o); if (o.d.closed && P.length > 2) P = [...P, P[0]]
  if (o.d.line === 'sandbag') return sandbags(P, !!o.d.closed).map(q => ({ model: q.model, p: [q.x, q.y, g.at(q.x, q.y)], ang: [0, q.yaw, 0], scale: 1, solid: true }))
  if (curved(o)) P = evenly(P, r.step)
  // the author's own choice, and never the same one twice in a row
  const mine = r.turn ? ((o.d.own ?? []) as string[]).filter(n => SPECIES[n]?.r) : [], models = mine.length ? mine : r.models; let last = ''; const next = () => { const L = models.length > 1 ? models.filter(m => m !== last) : models; return last = L[Math.floor(R() * L.length)] }
  const R = rng(hash(o.id)), out: Placed[] = []
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, (r.half ? Math.ceil : Math.round)(l / r.step)), yaw = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI
    for (let j = 0; j < k; j++) { const t = r.half && k > 1 && l > r.half * 2 ? (r.half + (l - 2 * r.half) * j / (k - 1)) / l : (j + .5) / k, x = a[0] + (b[0] - a[0]) * t + (R() - .5) * 2 * r.jit, y = a[1] + (b[1] - a[1]) * t + (R() - .5) * 2 * r.jit; out.push({ model: next(), p: [x, y, g.at(x, y) + (r.z ?? (r.turn ? -3 : 0))], ang: [r.tilt ?? 0, r.turn ? R() * r.turn : r.half ? yaw - 90 : r.jit ? yaw + 90 + (R() - .5) * 24 : yaw, 0], scale: r.turn ? .85 + R() * .35 : 1, solid: true, ...(r.turn && r0.step ? { core: Math.max(24, r.step * .5 + r.jit) } : {}) }) }
  }
  return out
}
/** a climb-over point near a fence or wall lines itself up with it: start x, y and direction */
export function climbSnap(o: Obj, objs: Obj[], fwd: number): [number, number, number] | null {
  const f = o.yaw * Math.PI / 180, mx = o.p[0] + Math.cos(f) * fwd / 2, my = o.p[1] + Math.sin(f) * fwd / 2; let best = 90, r: [number, number, number] | null = null
  for (const w of objs) { if (w.t !== 'wall') continue; const P = linePts(w); if (w.d.closed && P.length > 2) P.push(P[0]); if (P.length < 2) continue; const [d, s, t] = distToLine(mx, my, P); if (d >= best) continue; const a = P[s], b = P[s + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (nx * Math.cos(f) + ny * Math.sin(f) < 0) { nx = -nx; ny = -ny } if (nx * Math.cos(f) + ny * Math.sin(f) < .5) continue; best = d; const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; r = [x - nx * fwd / 2, y - ny * fwd / 2, (Math.atan2(ny, nx) * 180 / Math.PI + 360) % 360] }
  return r
}
/** what a man climbs over: anything he can stand in front of */
export const OVERS = ['fence_climb', 'wall_dive', 'jump_over_high_wall']
/** the highest wall soldiers cross on their own way. Over a higher one they go by order only */
export const NATURAL = 96
/** how high the wall is where he crosses it, seen from his feet. 0: nothing found there */
export function climbTop(o: Obj, objs: Obj[], fwd: number, g: Ground): number {
  const s = climbSnap(o, objs, fwd) ?? [o.p[0], o.p[1], o.yaw], f = s[2] * Math.PI / 180, x = s[0] + Math.cos(f) * fwd / 2, y = s[1] + Math.sin(f) * fwd / 2, foot = g.floor ? o.p[2] : g.at(s[0], s[1]) + o.p[2]; let top = 0
  for (const w of objs) {
    if (w.hidden) continue
    if (w.t === 'wall') { const P = linePts(w); if (w.d.closed && P.length > 2) P.push(P[0]); if (P.length < 2 || !['wall', 'row'].includes(LINES[w.d.line]?.group)) continue; if (distToLine(x, y, P)[0] < Math.max(10, LINES[w.d.line].w / 2 + 4)) top = Math.max(top, g.at(x, y) + (LINES[w.d.line].group === 'wall' ? w.d.h ?? LINES[w.d.line].h : LINES[w.d.line].h) - foot) }
    else if (w.t === 'block' && w.d.shape !== 'frame') { const a = w.yaw * Math.PI / 180, dx = x - w.p[0], dy = y - w.p[1], i = dx * Math.cos(a) + dy * Math.sin(a), j = dy * Math.cos(a) - dx * Math.sin(a); if (Math.abs(i) < w.d.w / 2 + 4 && Math.abs(j) < w.d.l / 2 + 4) top = Math.max(top, worldPos(g, w)[2] + w.d.h - foot) }
  }
  return Math.round(top)
}
/** how far down the ground is where he lands; the jump itself goes `dz` down. 0 to use that: nothing found, or no lower than he stands */
export function climbDrop(o: Obj, g: Ground, fwd: number, dz: number): number { const w = worldPos(g, o), f = o.yaw * Math.PI / 180, was = g.ref; g.from(w[2]); const z = g.at(w[0] + Math.cos(f) * (fwd + 16), w[1] + Math.sin(f) * (fwd + 16)) - w[2]; g.ref = was; return z < -8 && z > -600 ? z : dz }
/** the height he really crosses at: never lower than the wall */
export const climbOver = (o: Obj, objs: Obj[], fwd: number, g: Ground): number => Math.max(climbTop(o, objs, fwd, g), +(o.d.top ?? 0) || 0)
/** sows an area; keeps clear of buildings, roads, walls and water */
/** all sown areas of a map together; the game's own largest map has about 3700 models */
export const PLANTMAX = 4500
/** takes plants out evenly over all areas, grass before trees */
export function thinOut(L: [string, Placed[]][], max: number): Map<string, Placed[]> {
  const low = (m: Placed) => !SPECIES[m.model]?.r, count = (f: (m: Placed) => boolean) => L.reduce((s, q) => s + q[1].filter(f).length, 0), all = count(() => true); if (all <= max) return new Map(L)
  const grass = count(low), trees = all - grass, kt = Math.min(1, max * .8 / Math.max(1, trees)), kg = Math.min(1, Math.max(0, max - trees * kt) / Math.max(1, grass)); let a = 0, b = 0
  return new Map(L.map(([id, l]) => [id, l.filter(m => { if (low(m)) { b += kg; if (b >= 1) { b--; return true } return false } a += kt; if (a >= 1 - 1e-9) { a--; return true } return false })]))
}
/** the plants inside a closed row; the row itself comes from rowModels */
export function fillModels(o0: Obj, g: Ground, objs: Obj[], foot?: Footprint): Placed[] {
  if (o0.t !== 'wall' || !o0.d.fill || !GROWS(o0.d) || !(o0.d.pts?.length > 2)) return []
  const o = shut(o0), P = linePts(o), xs = P.map(q => q[0]), ys = P.map(q => q[1]), [a, b, c, d] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], mine = ((o.d.own ?? []) as string[]).filter(n => SPECIES[n]?.r)
  return plantModels({ ...o, t: 'plants', p: [(a + c) / 2, (b + d) / 2, o.p[2]], yaw: 0, d: { own: mine.length ? mine : ROW[o.d.line].models.filter(n => n !== 'fulltreea' /* looks almost white in numbers */), w: c - a, l: d - b, dens: o.d.fdens ?? 100, seed: hash(o.id) % 997 + 1 } } as Obj, g, objs, foot, [...P, P[0]])
}
/** what stands on a planted mountain: its share of trees, bushes and grass */
const HILLMIX: Record<string, { gap: number; m: [string, number][] }> = {
  grass: { gap: 118, m: [['grasstuft', 10], ['grasstuft2', 5], ['grasstuft3', 4], ['genericshrub', 1]] },
  few: { gap: 118, m: [['grasstuft', 26], ['grasstuft2', 14], ['grasstuft3', 10], ['genericshrub', 4], ['fullspikeyshrub', 3], ['roundfullshrub', 2], ['tallleafytreenormal', 1.4], ['tallleafytreetall', 1], ['tallskinnytreea', 1]] },
  mid: { gap: 124, m: [['grasstuft', 18], ['grasstuft2', 10], ['genericshrub', 4], ['fullspikeyshrub', 3], ['tallleafytreenormal', 3], ['tallskinnytreea', 2], ['tallleafytreetall', 2], ['pine', 1]] },
  wood: { gap: 150, m: [['grasstuft', 8], ['genericshrub', 3], ['fullspikeyshrub', 2], ['tallleafytreenormal', 4], ['tallskinnytreea', 4], ['fulltreea', 2], ['tallleafytreetall', 2], ['pine', 2]] },
}
const HILLSNOW: typeof HILLMIX = { grass: { gap: 260, m: [['tree_shortspruce_winter', 1]] }, few: { gap: 400, m: [['tree_winter_shortpine', 1], ['tree_shortspruce_winter', 1]] }, mid: { gap: 300, m: [['tree_winter_shortpine', 1], ['tree_winter_pine', 1], ['tree_shortspruce_winter', 1]] }, wood: { gap: 220, m: PLANTS.winter.m } }
/** the outline `r` away from the ridge of a mountain */
function round(o: Obj, r: number): XY[] {
  const P = linePts(o), Q = P.length > 1 ? P : [P[0], [P[0][0] + 1, P[0][1]] as XY], n = (i: number): XY => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }, cap = (i: number, s: number): XY[] => { const [x, y] = n(i); return Array.from({ length: 7 }, (_, k) => { const a = (k + 1) / 8 * Math.PI, c = Math.cos(a), q = Math.sin(a); return [Q[i][0] + r * s * (x * c + y * q), Q[i][1] + r * s * (y * c - x * q)] as XY }) }
  return [...Q.map((q, i): XY => [q[0] + n(i)[0] * r, q[1] + n(i)[1] * r]), ...cap(Q.length - 1, 1), ...Q.map((q, i): XY => [q[0] - n(i)[0] * r, q[1] - n(i)[1] * r]).reverse(), ...cap(0, -1)]
}
/** trees, bushes and grass of a planted mountain; nothing stands on its rock */
export function mountPlants(o: Obj, g: Ground, objs: Obj[], snow: boolean, foot?: Footprint): Placed[] {
  const M = o.t === 'mount' ? (snow ? HILLSNOW : HILLMIX)[o.d.grow] : null; if (!M || !linePts(o).length) return []
  const R = round(o, (o.d.w ?? 3000) * .44), xs = R.map(q => q[0]), ys = R.map(q => q[1]), [a, b, c, d] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], e = 40
  return plantModels({ ...o, t: 'plants', p: [(a + c) / 2, (b + d) / 2, 0], yaw: 0, d: { kinds: M, w: c - a, l: d - b, dens: 100, seed: hash(o.id) % 997 + 1 } } as Obj, g, objs, foot, [...R, R[0]]).filter(m => Math.abs(m.p[0]) < g.half - 60 && Math.abs(m.p[1]) < g.half - 60 && Math.hypot(g.at(m.p[0] + e, m.p[1]) - g.at(m.p[0] - e, m.p[1]), g.at(m.p[0], m.p[1] + e) - g.at(m.p[0], m.p[1] - e)) < 2 * e * .62)
}
/** rows of flat trees on the side of the mountain that looks away from the middle of the map */
export function mountCards(o: Obj, g: Ground, objs: Obj[], snow: boolean, col?: V3): Patch[] {
  if (o.t !== 'mount' || !o.d.grow || o.d.grow === 'grass' || o.d.back2 === false || !linePts(o).length) return []
  const L = linePts(o), m = L[Math.floor(L.length / 2)], W = o.d.w ?? 3000, l = Math.hypot(m[0], m[1]), far: XY = l > 200 ? [m[0] / l, m[1] / l] : [0, 1], roads = objs.filter(q => !q.hidden && ['road', 'river', 'wall'].includes(q.t)).map(q => ({ P: linePts(q), r: (q.d.w ?? 24) / 2 + 60 })).filter(q => q.P.length > 1), built = objs.filter(q => !q.hidden && (q.t === 'house' || q.t === 'building'))
  const ok = (x: number, y: number) => Math.abs(x) < g.half - 20 && Math.abs(y) < g.half - 20 && !roads.some(q => distToLine(x, y, q.P)[0] < q.r) && !built.some(q => Math.hypot(q.p[0] - x, q.p[1] - y) < Math.hypot(q.d.w ?? 500, q.d.l ?? 500) / 2 + 60)
  const rows = o.d.grow === 'few' ? [.17, .3] : o.d.grow === 'mid' ? [.13, .24, .35] : [.1, .19, .28, .37]
  return rows.flatMap((r, i) => { const R = round(o, W * r), S = L.length > 1 ? L : [L[0], [L[0][0] + 1, L[0][1]] as XY], on = R.map(q => { const [, k, t] = distToLine(q[0], q[1], S), f = [S[k][0] + (S[k + 1][0] - S[k][0]) * t, S[k][1] + (S[k + 1][1] - S[k][1]) * t]; return ((q[0] - f[0]) * far[0] + (q[1] - f[1]) * far[1]) / (W * r) > .1 }), st = R.findIndex((_, k) => on[k] && !on[(k + R.length - 1) % R.length]); if (st < 0) return []; const P: XY[] = []; for (let k = 0; k < R.length && on[(st + k) % R.length]; k++) P.push(R[(st + k) % R.length]); if (P.length < 2) return []
    return cardPatches(P, [snow ? 'snowwood' : ['leafy', 'bocage'][i % 2]], g, { size: 62 + 10 * i, col, low: true, ok, sink: 26, seed: hash(o.id) % 97 + i }) })
}
/** the flat trees on the mountains far away */
export const farCards = (p: Project, g: Ground, col?: V3) => { const far = farReach(p, g.half); return far ? farTrees(p, g.half, far, g.rimZ(), CARDS, col) : [] }
/** how many plants one filled shape may have */
export const FILLMAX = 2000
export function plantModels(o: Obj, g: Ground, objs: Obj[], foot?: Footprint, /** only inside of this outline */ ring?: XY[]): Placed[] {
  const A = ring ? null : areaPts(o), mix: { gap: number; m: [string, number][] } = o.d.kinds ?? PLANTS[o.d.mix] ?? PLANTS.meadow, own = ((o.d.own ?? []) as string[]).filter(n => SPECIES[n]), M: [string, number, number][] = (own.length ? own.map(n => [n, SPECIES[n].r ? 1 : 2] as [string, number]) : mix.m).map(q => [q[0], q[1], SPECIES[q[0]].r])
  const gap = own.length ? Math.max(44, Math.min(210, Math.max(...M.map(q => q[2])) * 1.6)) : mix.gap, dens = Math.max(10, o.d.dens ?? 100), R = rng((o.d.seed ?? 1) * 7919 + 13), W2 = o.d.w / 2, D = o.d.l / 2, X = new Xf(o.yaw, [o.p[0], o.p[1], 0]), out: Placed[] = [], step = gap * 100 / dens, reach = Math.hypot(W2, D) + 900, sum = M.reduce((s, q) => s + q[1], 0), big: [number, number, number][] = []; g.from(o.p[2])
  const boxes = objs.filter(q => !q.hidden && ['house', 'building', 'block', 'water', 'rubble'].includes(q.t) && Math.hypot(q.p[0] - o.p[0], q.p[1] - o.p[1]) < reach).map(q => { const b = q.t === 'building' ? foot?.(q) ?? [-250, -250, 250, 250] : [-q.d.w / 2, -q.d.l / 2, q.d.w / 2, q.d.l / 2], a = -q.yaw * Math.PI / 180; return { q, b, c: Math.cos(a), s: Math.sin(a), ex: q.d.annex } }), lines = objs.filter(q => !q.hidden && ['road', 'wall', 'river', 'bridge', 'trench'].includes(q.t)).map(q => { const P = linePts(q); return { P, w: (isLake(q) ? 0 : (q.d.w ?? 24) / 2) + (q.t === 'river' || q.t === 'trench' ? 20 : walkOf(q)), far: isLake(q) ? wetFar(q, P) : null as null | ((x: number, y: number) => number) } }).filter(q => q.P.length > 1); if (ring) lines.push({ P: ring, w: 12, far: null })
  // a dense wood lets its crowns grow into each other
  const near = .8 * Math.max(.45, Math.min(1, 100 / dens)), C: [number, number][] = [], taken = new Set<number>()
  for (let y = -D + step / 2; y < D; y += step) for (let x = -W2 + step / 2; x < W2; x += step) { const u = x + (R() - .5) * step * .95, v = y + (R() - .5) * step * .95; if (A ? !inPoly(A, u, v) : o.d.round && (u / W2) ** 2 + (v / D) ** 2 > 1) continue; const q = X.pt([u, v, 0]); if (!ring || inLine(q[0], q[1], ring)) C.push([q[0], q[1]]) }
  for (let i = C.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [C[i], C[j]] = [C[j], C[i]] }
  const free = (i: number, r: number) => { const [px, py] = C[i], pad = r ? Math.max(24, r * .55) : 10; if (g.gone(px, py)) return false
    if (boxes.some(b => { const dx = px - b.q.p[0], dy = py - b.q.p[1], i = dx * b.c - dy * b.s, j = dx * b.s + dy * b.c, e = pad + (b.ex ? Math.max(b.ex.w, b.ex.l) : 0); return i > b.b[0] - e && i < b.b[2] + e && j > b.b[1] - e && j < b.b[3] + e })) return false
    return !lines.some(l => (l.far ? l.far(px, py) : distToLine(px, py, l.P)[0]) < l.w + pad) && (!r || !big.some(b => Math.hypot(b[0] - px, b[1] - py) < (b[2] + r) * near)) }
  // everybody gets his share: the one furthest behind picks the next place. A kind that finds no room any more holds the small ones back too, or they would fill the whole wood
  const top = ring ? FILLMAX : 900, all = Math.min(top, C.length), K = M.map(q => ({ m: q[0], r: q[2], want: all * q[1] / sum, n: 0, at: 0, full: false })).sort((a, b) => b.r - a.r), T = K.filter(q => q.r), W = K.filter(q => !q.r)
  for (const L of [T, W]) for (;;) {
    const open = L.filter(q => !q.full && q.n < Math.round(q.want)); if (!open.length || out.length >= top) break; const stuck = L.filter(q => q.full), low = stuck.length ? Math.min(...stuck.map(q => q.n / q.want)) : 1
    const k = open.reduce((a, b) => b.n / b.want < a.n / a.want ? b : a); if (L === T && k.n / k.want > low * 1.35 + 2 / k.want) break
    while (k.at < C.length && (taken.has(k.at) || !free(k.at, k.r))) k.at++; if (k.at >= C.length) { k.full = true; continue }
    const [px, py] = C[k.at]; taken.add(k.at); k.n++; if (k.r) big.push([px, py, k.r]); out.push({ model: k.m, p: [px, py, g.at(px, py) - (k.r > 60 ? 5 : 2)], ang: [0, R() * 360, 0], scale: .8 + R() * .45, solid: k.r > 60 })
  }
  return out
}
/** flat pictures of trees along a line. Every kind has a row of its own, one behind the other */
export function cardPatches(P: XY[], kinds: string[], g: Ground, o: { size?: number; gap?: number; both?: boolean; seed?: number; sink?: number; col?: V3; ok?: (x: number, y: number) => boolean; foot?: (x: number, y: number) => number; /** the row gets lower towards its ends */ low?: boolean } = {}): Patch[] {
  const out: Patch[] = [], size = (o.size ?? 100) / 100, R = rng((o.seed ?? 7) * 31 + 5), L = [0]; for (let i = 0; i + 1 < P.length; i++) L.push(L[i] + Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])); const len = L[L.length - 1]; if (!(len > 8)) return out
  const at = (d: number, off: number): XY => { d = clamp(d, 0, len); let i = 0; while (i < P.length - 2 && L[i + 1] < d) i++; const l = L[i + 1] - L[i] || 1, t = (d - L[i]) / l, dx = (P[i + 1][0] - P[i][0]) / l, dy = (P[i + 1][1] - P[i][1]) / l; return [P[i][0] + dx * l * t - dy * off, P[i][1] + dy * l * t + dx * off] }
  kinds.filter(k => CARDS[k]).sort((a, b) => CARDS[a].h - CARDS[b].h).forEach((k, row) => {
    const c = CARDS[k], h = c.h * size, w0 = h * c.w, off = row * (o.gap ?? 60), n = Math.max(1, Math.round(len / (c.run ? w0 : w0 * .8))), stepw = len / n, w = c.run ? stepw : Math.min(w0, len)
    for (let i = 0; i < n; i++) {
      const m = (i + .5) * stepw + (c.run ? 0 : (R() - .5) * stepw * .3), s = c.run ? 1 : .8 + R() * .35, flip = !c.run && R() < .5, A = m - w * s / 2, cols = Math.max(2, Math.ceil(w * s / 128) + 1), jog = c.run ? 0 : (R() - .5) * 60, pt = Array.from({ length: cols }, (_, j) => { const t = j / (cols - 1), q = at(A + w * s * t, off + jog); return { q, t: flip ? 1 - t : t, u: o.low ? .4 + .6 * ((v: number) => v * v * (3 - 2 * v))(clamp(Math.min(A + w * s * t, len - A - w * s * t) / Math.min(520, len * .3), 0, 1)) : 1 } })
      if (o.ok && pt.some(v => !o.ok!(v.q[0], v.q[1]))) continue; const z = pt.map(v => Math.max(g.at(v.q[0], v.q[1]) - (o.sink ?? 10), o.foot?.(v.q[0], v.q[1]) ?? -1e9))
      const rows = [0, 1].map(up => pt.map((v, j) => [v.q[0], v.q[1], z[j] + up * h * s * v.u, v.t, 1 - up, ...(o.col ?? [255, 255, 255]), 255] as PVert))
      out.push(new Patch(c.sh, rows, 16)); if (o.both !== false) out.push(new Patch(c.sh, [...rows].reverse(), 16))
    }
  })
  return out
}
/** trees made of two pictures through each other, one from north to south and one from east to west: where they stand along the line */
export function crossSpots(o: Obj, g: Ground): { p: V3; k: string; s: number; flip: boolean }[] {
  if (o.d.line !== 'card' || !o.d.cross) return []; g.from(o.p[2]); let P = linePts(o); if (P.length < 2) return []; const ring = !!o.d.closed && P.length > 2; if (ring) P = [...P, P[0]]
  const L = [0]; for (let i = 0; i + 1 < P.length; i++) L.push(L[i] + Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])); const len = L[L.length - 1], gap = Math.max(60, o.d.cgap ?? 520), steps = Math.floor(len / gap + .5), K = ((o.d.cards?.length ? o.d.cards : ['oak2']) as string[]).filter(k => CARDS[k]), R = rng(hash(o.id)); if (!K.length) return []
  // one tree stands in the middle, more of them from one end to the other
  return Array.from({ length: steps < 1 ? 1 : ring ? steps : steps + 1 }, (_, j) => { const d = steps < 1 ? len / 2 : len * j / steps; let i = 0; while (i < P.length - 2 && L[i + 1] < d) i++; const t = (d - L[i]) / (L[i + 1] - L[i] || 1), x = P[i][0] + (P[i + 1][0] - P[i][0]) * t, y = P[i][1] + (P[i + 1][1] - P[i][1]) * t; return { p: [x, y, g.at(x, y)] as V3, k: K[Math.floor(R() * K.length)], s: steps < 1 ? 1 : .88 + R() * .24, flip: R() < .5 } })
}
export function crossCards(o: Obj, g: Ground, col: V3 = [255, 255, 255]): Patch[] {
  const a = o.yaw * Math.PI / 180, size = (o.d.csize ?? 100) / 100, out: Patch[] = []
  for (const q of crossSpots(o, g)) { const c = CARDS[q.k], h = c.h * size * q.s, w = h * (c.run ? Math.min(c.w, 1) : c.w); for (const f of [a, a + Math.PI / 2]) { const X = Math.cos(f) * w / 2, Y = Math.sin(f) * w / 2, st = (1 - 2 * (c.stem ?? .5)) * (q.flip ? -1 : 1), rows = [0, 1].map(up => [-1, 0, 1].map(s => [q.p[0] + X * (s + st), q.p[1] + Y * (s + st), q.p[2] - 8 + up * h, q.flip ? .5 - s / 2 : .5 + s / 2, 1 - up, ...col, 255] as PVert)); out.push(new Patch(c.sh, rows, 16), new Patch(c.sh, [...rows].reverse(), 16)) } }
  return out
}
/** the drawn screen of flat trees */
export const lineCards = (o: Obj, g: Ground, col?: V3): Patch[] => { if (o.d.cross) return crossCards(o, g, col); g.from(o.p[2]); let P = linePts(o); if (o.d.closed && P.length > 2) P = [...P, P[0]]; return cardPatches(P, o.d.cards?.length ? o.d.cards : ['leafy'], g, { size: o.d.csize, col, seed: hash(o.id) % 997 }) }
/** flat trees all around the map, outside its border */
export function edgeCards(o: Obj, g: Ground, col?: V3): Patch[] {
  const own = ((o.d.cards ?? []) as string[]).filter(k => CARDS[k]), P = edgeLine(o), out: Patch[] = []; if (P.length < 4) return out
  // where a river leaves, a wood far behind closes the view: low bushes stop at the bank, tall trees go on across with their feet at the water
  const RV = g.rivers.length > 0, foot = RV ? (x: number, y: number) => { const q = shoreOf(g, x, y); return q && q.d < q.bank ? q.s - 5 : -1e9 } : undefined, dry = RV ? (x: number, y: number) => { const q = shoreOf(g, x, y); return !q || q.d > Math.min(24, q.bank * .3) } : undefined, close = RV && !own.some(k => CARDS[k].h >= 400) && (own.length > 0 || (!!o.d.deco && o.d.deco !== 'none')) ? 'bocage' : ''
  if (!own.length && !close) return out; let area = 0; for (let i = 0; i + 1 < P.length; i++) area += P[i][0] * P[i + 1][1] - P[i + 1][0] * P[i][1]
  const Q = area > 0 ? P : [...P].reverse(), D = densify(Q, 96);   // left hand side is inside, so the pictures stand to the right
  ;[...own, ...(close ? [close] : [])].sort((a, b) => CARDS[a].h - CARDS[b].h).forEach((k, row) => {
    const full = o.d.thick === 'full' && o.d.deco !== 'none', off = (CARDS[k].h < 200 ? full && o.d.deco !== 'trees' ? 118 : 60 : o.d.thick && o.d.deco !== 'bushes' && o.d.deco !== 'none' ? 440 : o.d.deco === 'trees' || o.d.deco === 'both' ? 400 : 180) + row * 130, S: XY[] = []
    for (let i = 0; i < D.length - 1; i++) { const a = D[(i + D.length - 2) % (D.length - 1)], b = D[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, at = (o: number): XY => [D[i][0] + (b[1] - a[1]) / l * o, D[i][1] - (b[0] - a[0]) / l * o]; let e = off; while (e > 24 && g.gone(...at(e))) e *= .85; const [x, y] = at(e); if (g.gone(x, y) || inLine(x, y, P) || distToLine(x, y, P)[0] < e * .94) continue; S.push([x, y]) }
    const draw = (L: XY[]) => out.push(...cardPatches(L, [k], g, { size: o.d.csize, col, both: false, seed: hash(o.id + k) % 997, sink: 24, foot: CARDS[k].h >= 400 ? foot : undefined, ok: CARDS[k].h < 400 ? dry : undefined }))
    if (k === close) { let run: XY[] = []; const C = [...S, S[0]]; for (const v of C) { const q = shoreOf(g, v[0], v[1]); if (q && q.d < q.bank + 260) run.push(v); else { if (run.length > 2) draw(run); run = [] } } if (run.length > 2) draw(run) } else if (S.length > 2) draw([...S, S[0]])
  }); return out
}
/** a thin sheet of wire whose texture begins at the top; `tall` draws one picture from the top to the foot */
export function wire(a: XY, b: XY, z0: number, z1: number, tex: string, scale: number, tall = 0, v = scale): Brush {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * .5, ny = (b[0] - a[0]) / l * .5, N = 'common/nodraw', q = prism([[a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]], z0, z1, { side: tex, ends: [tex, N, tex, N], top: N, bottom: N }, scale), s = tall ? (z1 - z0) / tall : v, u = tall ? s : scale
  for (const f of q.faces) if (f.sh === tex) { f.t[3] = u; f.t[4] = s; f.t[1] = (z1 / s) % 4096 } return q
}
/** wire or bars between posts, each piece level like a real fence on a slope */
function netBrushes(o: Obj, g: Ground, P: XY[]): Brush[] {
  const k = o.d.line, M = LINEMAT[k], tex = o.d.tex || (k === 'rail' && o.d.h > 72 ? 'austria/transparents/metal_masked@ironfence1' : M.side), wood = o.d.top || M.top, sc = +(o.d.texs || M.scale), h = o.d.h, e = LINES[k].w / 2, out: Brush[] = [], span = k === 'chain' ? 160 : k === 'barbed' ? 96 : 128, D = P.slice(0, -1).flatMap((a, i) => { const L = densify([a, P[i + 1]], curved(o) || o.d.joined ? 64 : span); return i ? L.slice(1) : L }).filter((p, i, A) => !i || Math.hypot(p[0] - A[i - 1][0], p[1] - A[i - 1][1]) > 2)
  if (k === 'guard') { // one long plate in front of the posts, which are models
    for (let i = 0; i + 1 < D.length; i++) { const [a, b] = [D[i], D[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, za = g.at(...a) + h, zb = g.at(...b) + h, q = prism([[a[0] + nx * 2, a[1] + ny * 2], [b[0] + nx * 2, b[1] + ny * 2], [b[0] + nx * 4, b[1] + ny * 4], [a[0] + nx * 4, a[1] + ny * 4]], Math.min(za, zb) - 16, [za, zb, zb, za], { side: tex, top: tex, bottom: tex }, sc), hi = Math.max(za, zb); for (const f of q.faces) { f.t[4] = M.v!; f.t[1] = (hi / M.v!) % 4096 } out.push(q) }
    return out
  }
  const thorn = k === 'camp' && h > 110 ? 28 : k === 'chain' && h > 60 ? 9 : 0, posts: { p: XY; z: number }[] = []
  for (let i = 0; i + 1 < D.length; i++) {
    const [a, b] = [D[i], D[i + 1]], ga = g.at(...a), gb = g.at(...b), z1 = Math.max(ga, gb) + h, z0 = Math.min(ga, gb) - 4, top = z1 - thorn, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l
    const beam = (z: number, t: number, w: number, m = wood) => out.push(prism([[a[0] - nx * w, a[1] - ny * w], [b[0] - nx * w, b[1] - ny * w], [b[0] + nx * w, b[1] + ny * w], [a[0] + nx * w, a[1] + ny * w]], z, z + t, m, .25))
    if (k === 'rail') { beam(z0 - 20, Math.max(ga, gb) + 4 - z0 + 20, 4); out.push(wire(a, b, Math.max(ga, gb) + 4, z1, tex, sc, tex.endsWith('ironfence1') ? 512 : 256)) } else out.push(wire(a, b, z0, top, tex, sc, 0, o.d.texs ? sc * (M.v ?? M.scale) / M.scale : M.v))
    if (k === 'chain' || k === 'hog' || k === 'coop') beam(top - 1, 2, k === 'chain' ? 1 : 2); if (thorn) out.push(wire(a, b, top + (k === 'chain' ? 1 : 0), z1, k === 'chain' ? 'normandy/transparents/metal_masked@barbed_fence1' : 'industrial/metal_fence_nonsolid@barbed4point', k === 'chain' ? .1 : .055))
    for (const p of [a, b]) { const q = posts.find(q => Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) < 3); if (q) q.z = Math.max(q.z, z1); else posts.push({ p, z: z1 }) }
  }
  if (!M.bare) for (const { p, z } of posts) out.push(box(p[0] - e, p[1] - e, g.at(...p) - 24, p[0] + e, p[1] + e, z + (k === 'rail' || k === 'barbed' || k === 'thorn' ? 3 : 1), wood, .25))
  return out
}
export function wallBrushes(o: Obj, g: Ground): Brush[] {
  const out = wallShape(o, g), M = LINEMAT[o.d.line]; if (!M?.hang || o.d.tex) return out; const s = +(o.d.texs || M.scale)
  for (const b of out) { const z = Math.max(...b.verts().map(v => v[2])); for (const f of b.faces) if (f.sh === M.side) f.t[1] = (z / s) % 4096 } return out
}
function wallShape(o: Obj, g: Ground): Brush[] {
  const L = LINES[o.d.line]; if (!L || L.group !== 'wall') return []
  g.from(o.p[2])
  let P = linePts(o); if (o.d.closed && P.length > 2) P = [...P, P[0]]
  if (L.made) { const M = LINEMAT[o.d.line], post = o.d.top || M.top; return plankFence(o.d.line, P, o.d.h, o.d.wear ?? 15, { board: o.d.tex || M.side, post, end: o.d.top || 'normandy/trim/wood@wood_end', scale: +(o.d.texs || M.scale) }, (x, y) => g.at(x, y), curved(o) || o.d.joined) }
  if (L.net) return netBrushes(o, g, P)
  const M = LINEMAT[o.d.line], m = { side: o.d.tex || M.side, top: o.d.top || o.d.tex || M.top, scale: +(o.d.texs || M.scale) }, w = L.w / 2, h = o.d.h, out: Brush[] = [], cap = ['stone', 'brick', 'concrete'].includes(o.d.line)
  if (curved(o) || o.d.joined) { // pieces of a bend meet in the middle of their corner, without posts
    const D = densify(P, 128).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1), N = D.length, loop = !!o.d.closed, dir = (i: number): XY => { const a = D[i], b = D[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
    const cut = (i: number): { n: XY; sharp: boolean } => { const u = i ? dir(i - 1) : loop ? dir(N - 2) : dir(0), v = i < N - 1 ? dir(i) : loop ? dir(0) : dir(N - 2), x = u[0] + v[0], y = u[1] + v[1], l = Math.hypot(x, y); if (l < 1.2) return { n: [-v[1], v[0]], sharp: true }; const k = 2 / l; return { n: [-y / l * k, x / l * k], sharp: false } }
    for (let i = 0; i + 1 < N; i++) {
      const a = D[i], b = D[i + 1], na = cut(i), nb = cut(i + 1), u = dir(i), A: XY = na.sharp ? [-u[1], u[0]] : na.n, B: XY = nb.sharp ? [-u[1], u[0]] : nb.n, za = g.at(...a) + h, zb = g.at(...b) + h, z0 = Math.min(za, zb) - h - 24
      const q = (e: number): XY[] => [[a[0] - A[0] * e, a[1] - A[1] * e], [b[0] - B[0] * e, b[1] - B[1] * e], [b[0] + B[0] * e, b[1] + B[1] * e], [a[0] + A[0] * e, a[1] + A[1] * e]]
      if (cap) { out.push(prism(q(w), z0, [za - 5, zb - 5, zb - 5, za - 5], { side: m.side }, m.scale)); out.push(slab(q(w + 2), [za - 5, zb - 5, zb - 5, za - 5], 5, m.top)) }
      else out.push(prism(q(w), z0, [za, zb, zb, za], { side: m.side, top: m.top }, m.scale))
      for (const [c, on] of [[a, na.sharp || i === 0 && !loop], [b, i === N - 2 && !loop]] as [XY, boolean][]) if (on && o.d.line !== 'hedge') { const z = g.at(...c), e = w + (o.d.line === 'fence' ? 2 : 3); out.push(box(c[0] - e, c[1] - e, z - 24, c[0] + e, c[1] + e, z + h + 6, { side: m.side, top: m.top }, m.scale)) }
    }
    return out
  }
  for (let i = 0; i + 1 < P.length; i++) {
    const D = densify([P[i], P[i + 1]], 128)
    for (let j = 0; j + 1 < D.length; j++) {
      const [a, b] = [D[j], D[j + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) continue
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, za = g.at(...a) + h, zb = g.at(...b) + h, z0 = Math.min(za, zb) - h - 24
      const q = (e: number): [number, number][] => [[a[0] - nx * e, a[1] - ny * e], [b[0] - nx * e, b[1] - ny * e], [b[0] + nx * e, b[1] + ny * e], [a[0] + nx * e, a[1] + ny * e]]
      if (cap) { out.push(prism(q(w), z0, [za - 5, zb - 5, zb - 5, za - 5], { side: m.side }, m.scale)); const c = q(w + 2), low = Math.min(za, zb) - 5; out.push(slab(c, [za - 5, zb - 5, zb - 5, za - 5], 5, m.top)); void low }
      else out.push(prism(q(w), z0, [za, zb, zb, za], { side: m.side, top: m.top }, m.scale))
    }
    // posts close the joints at the corners
    for (const c of i === 0 ? [P[0], P[1]] : [P[i + 1]]) if (!o.d.plain?.includes(P.indexOf(c)) && (o.d.line !== 'hedge' || (c !== P[0] && c !== P[P.length - 1]))) { const z = g.at(...c), e = w + (o.d.line === 'fence' ? 2 : 3); out.push(box(c[0] - e, c[1] - e, z - 24, c[0] + e, c[1] + e, z + h + (o.d.line === 'hedge' ? -2 : 6), { side: m.side, top: m.top }, m.scale)) }
  }
  return out
}
/** plate of even thickness whose bottom follows the given corner heights */
export function slab(q: [number, number][], z: number[], t: number, sh: string, scale = .25): Brush {
  const P = q.map((p, i) => [p[0], p[1], z[i]] as V3), U = P.map(p => [p[0], p[1], p[2] + t] as V3), T = [0, 0, 0, scale, scale, 0, 0, 0, 0], f = (a: V3, b: V3, c: V3) => ({ p: [a, c, b] as [V3, V3, V3], sh, t: [...T] })
  return new Brush([f(U[0], U[1], U[2]), f(P[2], P[1], P[0]), ...P.map((_, i) => { const j = (i + 1) % P.length; return f(P[i], P[j], U[j]) })])
}
/** the lower edge of an invisible wall that does not follow the ground: a storey, a doorway, a window */
export const borderBase = (o: Obj, g: Ground): number | null => { if (!o.d.flat) return null; g.from(o.p[2]); return worldPos(g, o)[2] }
export function borderBrushes(o: Obj, g: Ground): Brush[] {
  const base = borderBase(o, g)
  g.from(o.p[2])
  let P = linePts(o); if (o.d.closed && P.length > 2) P = [...P, P[0]]
  const out: Brush[] = [], D = P.length > 1 ? densify(P, 192) : []
  if (o.d.who === 'axis' || o.d.who === 'allies') return out
  for (let i = 0; i + 1 < D.length; i++) { const [a, b] = [D[i], D[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) continue; const nx = -(b[1] - a[1]) / l * 6, ny = (b[0] - a[0]) / l * 6, ex = (b[0] - a[0]) / l * 4, ey = (b[1] - a[1]) / l * 4, Z = [0, .17, .33, .5, .67, .83, 1].map(t => g.at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)), z0 = base === null ? Math.min(...Z) - 64 : base - 4, z1 = (base ?? Math.max(...Z)) + (o.d.h ?? 340)
    out.push(prism([[a[0] - ex - nx, a[1] - ey - ny], [b[0] + ex - nx, b[1] + ey - ny], [b[0] + ex + nx, b[1] + ey + ny], [a[0] - ex + nx, a[1] - ey + ny]], z0, z1, o.d.who === 'ai' ? 'common/clipmonster' : o.d.who === 'all' ? 'common/clip' : o.d.who === 'bullets' ? 'common/clip_nosight' : 'common/clipplayer')) }
  return out
}

export function solidTest(brushes: Brush[], more: [V3, number][][] = []) {
  const skip = /clipplayer|common\/(hint|skip|trigger|origin|water)/, G = new Map<string, { pl: [V3, number][]; lo: V3; hi: V3 }[]>(), S = 256
  for (const pl of [...brushes.filter(b => !b.faces.some(f => skip.test(f.sh))).map(b => b.faces.map(f => planeOf(f.p))), ...more]) { const v = cornersOf(pl); if (v.length < 4) continue
    const lo = [0, 1, 2].map(i => Math.min(...v.map(q => q[i]))) as V3, hi = [0, 1, 2].map(i => Math.max(...v.map(q => q[i]))) as V3, e = { pl, lo, hi }
    for (let x = Math.floor((lo[0] - 32) / S); x <= Math.floor((hi[0] + 32) / S); x++) for (let y = Math.floor((lo[1] - 32) / S); y <= Math.floor((hi[1] + 32) / S); y++) { const k = x + ',' + y, l = G.get(k); l ? l.push(e) : G.set(k, [e]) } }
  /** does a standing man of half width r fit here? */
  return (x: number, y: number, z: number, r = 16, step = 18, high = 70) => {
    const l = G.get(Math.floor(x / S) + ',' + Math.floor(y / S)); if (!l) return false
    const lo = z + step, hi = z + high
    return l.some(e => x + r > e.lo[0] && x - r < e.hi[0] && y + r > e.lo[1] && y - r < e.hi[1] && hi > e.lo[2] && lo < e.hi[2] && e.pl.every(([n, d]) => n[0] * x + n[1] * y - r * (Math.abs(n[0]) + Math.abs(n[1])) + Math.min(n[2] * lo, n[2] * hi) < d - .1))
  }
}
export type { Prim }
/** the machine guns that stand in a house, in its own coordinates: the furniture keeps away from them */
export function gunsIn(o: Obj, objs: Obj[], g: Ground): V3[] {
  if (o.t !== 'house' || o.d.noin) return []; const a = worldPos(g, o), r = -o.yaw * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), far = Math.max(o.d.w, o.d.l) + 700
  return objs.filter(q => q.t === 'mg' && !q.hidden && Math.hypot(q.p[0] - o.p[0], q.p[1] - o.p[1]) < far).flatMap(q => { const p = worldPos(g, q), x = p[0] - a[0], y = p[1] - a[1], l: V3 = [Math.round(x * c - y * s), Math.round(x * s + y * c), Math.round(p[2] - a[2] - 6)], A = o.d.annex?.w ? Math.max(o.d.annex.w, o.d.annex.l) : 0; return Math.abs(l[0]) < o.d.w / 2 + A + 20 && Math.abs(l[1]) < o.d.l / 2 + A + 20 ? [l] : [] })
}
/** the broken places with wooden studs in the walls of a house, in its own coordinates and with half their width: nothing stands before them */
export function gapsIn(o: Obj, objs: Obj[], g: Ground): number[][] {
  if (o.t !== 'house' || o.d.noin) return []; const L = objs.filter(q => q.t === 'brk' && !q.hidden && q.d.stud && q.d.beams !== false && q.d.host === o.id && q.d.pts?.length > 2); if (!L.length) return []
  const a = worldPos(g, o), r = -o.yaw * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return L.map(q => { const p = worldPos(g, q), x = p[0] - a[0], y = p[1] - a[1]; return [Math.round(x * c - y * s), Math.round(x * s + y * c), Math.round(p[2] - a[2] - 6), Math.max(...q.d.pts.map((v: number[]) => Math.abs(v[0])))] })
}
export const withGuns = (o: Obj, objs: Obj[], g: Ground): Obj => { const l = gunsIn(o, objs, g), b = gapsIn(o, objs, g); return l.length || b.length ? { ...o, d: { ...o.d, ...(l.length ? { guns: l } : {}), ...(b.length ? { gaps: b } : {}) } } : o }
